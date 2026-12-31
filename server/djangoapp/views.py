
from django.contrib.auth.models import User
from django.contrib.auth import logout, login, authenticate
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

import logging
import json

from .populate import initiate
from .models import CarMake, CarModel
from .restapis import get_request, analyze_review_sentiments, post_review


logger = logging.getLogger(__name__)


# Login user
@csrf_exempt
def login_user(request):
    if request.method != "POST":
        return JsonResponse({"message": "POST required"}, status=405)

    try:
        data = json.loads(request.body)
        username = data.get("userName")
        password = data.get("password")

        user = authenticate(username=username, password=password)

        if user is not None:
            login(request, user)
            request.session.save()

            return JsonResponse({
                "userName": username,
                "status": "Authenticated"
            })

        return JsonResponse({
            "userName": username,
            "status": "Invalid credentials"
        }, status=401)

    except Exception as e:
        logger.exception("Login error")
        return JsonResponse({"message": "Login failed"}, status=400)


# Logout user
@csrf_exempt
def logout_request(request):
    logout(request)
    return JsonResponse({"userName": ""})


# Register user
@csrf_exempt
def registration(request):
    if request.method != "POST":
        return JsonResponse({"message": "POST required"}, status=405)

    try:
        data = json.loads(request.body)

        username = data.get("userName")
        password = data.get("password")
        first_name = data.get("firstName")
        last_name = data.get("lastName")
        email = data.get("email")

        if User.objects.filter(username=username).exists():
            return JsonResponse({
                "userName": username,
                "error": "Already Registered"
            }, status=400)

        user = User.objects.create_user(
            username=username,
            first_name=first_name,
            last_name=last_name,
            password=password,
            email=email
        )

        login(request, user)
        request.session.save()

        return JsonResponse({
            "userName": username,
            "status": "Authenticated"
        })

    except Exception:
        logger.exception("Registration error")
        return JsonResponse({"message": "Registration failed"}, status=400)


# Get cars
def get_cars(request):
    count = CarMake.objects.count()

    if count == 0:
        initiate()

    car_models = CarModel.objects.select_related('car_make')

    cars = []
    for car_model in car_models:
        cars.append({
            "CarModel": car_model.name,
            "CarMake": car_model.car_make.name
        })

    return JsonResponse({"CarModels": cars})


# Get dealerships
def get_dealerships(request, state="All"):
    if state == "All":
        endpoint = "/fetchDealers"
    else:
        endpoint = "/fetchDealers/" + state

    dealerships = get_request(endpoint)

    return JsonResponse({
        "status": 200,
        "dealers": dealerships
    })


# Get dealer reviews
def get_dealer_reviews(request, dealer_id):
    if dealer_id:
        endpoint = "/fetchReviews/dealer/" + str(dealer_id)
        reviews = get_request(endpoint)

        for review_detail in reviews:
            response = analyze_review_sentiments(
                review_detail['review']
            )

            if response and 'sentiment' in response:
                review_detail['sentiment'] = response['sentiment']
            else:
                review_detail['sentiment'] = 'neutral'

        return JsonResponse({
            "status": 200,
            "reviews": reviews
        })

    return JsonResponse({
        "status": 400,
        "message": "Bad Request"
    })


# Get dealer details
def get_dealer_details(request, dealer_id):
    if dealer_id:
        endpoint = "/fetchDealer/" + str(dealer_id)
        dealership = get_request(endpoint)

        return JsonResponse({
            "status": 200,
            "dealer": dealership
        })

    return JsonResponse({
        "status": 400,
        "message": "Bad Request"
    })


# Add review (only authenticated users)
@csrf_exempt
def add_review(request):
    if request.method != "POST":
        return JsonResponse({"message": "POST required"}, status=405)

    if request.user.is_anonymous:
        return JsonResponse({
            "status": 403,
            "message": "Unauthorized. Please log in again."
        }, status=403)

    try:
        data = json.loads(request.body)
        post_review(data)

        return JsonResponse({"status": 200})

    except Exception:
        logger.exception("Error posting review")
        return JsonResponse({
            "status": 500,
            "message": "Error in posting review"
        }, status=500)
