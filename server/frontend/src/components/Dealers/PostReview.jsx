
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./Dealers.css";
import "../assets/style.css";
import Header from "../Header/Header";

const PostReview = () => {
  const { id } = useParams();

  const [dealer, setDealer] = useState({});
  const [review, setReview] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [date, setDate] = useState("");
  const [carmodels, setCarmodels] = useState([]);
  const [loading, setLoading] = useState(false);

  const rootUrl = window.location.origin;

  const dealerUrl = `${rootUrl}/djangoapp/dealer/${id}`;
  const reviewUrl = `${rootUrl}/djangoapp/add_review`;
  const carModelsUrl = `${rootUrl}/djangoapp/get_cars`;

  // Fetch dealer details
  const getDealer = async () => {
    try {
      const res = await fetch(dealerUrl);
      const data = await res.json();

      if (res.ok && data.status === 200 && data.dealer) {
        setDealer(data.dealer);
      } else {
        console.error("Dealer details not found:", data);
      }
    } catch (error) {
      console.error("Dealer loading error:", error);
    }
  };

  // Fetch car models
  const getCars = async () => {
    try {
      const res = await fetch(carModelsUrl);
      const data = await res.json();

      if (res.ok && Array.isArray(data.CarModels)) {
        setCarmodels(data.CarModels);
      } else {
        console.error("Car models response:", data);
      }
    } catch (error) {
      console.error("Car models loading error:", error);
    }
  };

  // Submit review
  const postReview = async () => {
    let name =
      `${sessionStorage.getItem("firstname") || ""} ${sessionStorage.getItem("lastname") || ""}`.trim();

    if (!name) {
      name = sessionStorage.getItem("username") || "";
    }

    if (!name) {
      alert("Please login before posting a review.");
      return;
    }

    if (!review.trim() || !date || !model || !year) {
      alert("All details are mandatory.");
      return;
    }

    const selectedCar = carmodels.find(
      (car) => `${car.CarMake} ${car.CarModel}` === model
    );

    if (!selectedCar) {
      alert("Please select a valid car make and model.");
      return;
    }

    const yearNumber = Number(year);

    if (
      !Number.isInteger(yearNumber) ||
      yearNumber < 2015 ||
      yearNumber > 2026
    ) {
      alert("Enter a valid car year between 2015 and 2026.");
      return;
    }

    const reviewData = {
      name: name,
      dealership: id,
      review: review.trim(),
      purchase: true,
      purchase_date: date,
      car_make: selectedCar.CarMake,
      car_model: selectedCar.CarModel,
      car_year: yearNumber,
    };

    try {
        setLoading(true);
      
        const res = await fetch(reviewUrl, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(reviewData),
        });
      
        const data = await res.json();
      
        console.log("Review response:", data);
      
        if (res.ok && data.status === 200) {
          alert("Review posted successfully!");
          window.location.href = `/dealer/${id}`;
        } else {
          alert(data.message || "Unable to post review.");
        }
      
      } catch (error) {
        console.error("Review submission error:", error);
        alert("Unable to submit review. Please check the server.");
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    getDealer();
    getCars();
  }, [id]);

  return (
    <div>
      <Header />

      <div
        style={{
          margin: "5%",
          maxWidth: "600px",
        }}
      >
        <h1
          style={{
            color: "darkblue",
            marginBottom: "25px",
          }}
        >
          {dealer.full_name || "Dealer Details"}
        </h1>

        {/* Review */}
        <div style={{ marginBottom: "20px" }}>
          <label
            htmlFor="review"
            style={{
              display: "block",
              marginBottom: "8px",
            }}
          >
            Your Review
          </label>

          <textarea
            id="review"
            rows="6"
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Write your review here..."
            style={{
              width: "100%",
              minHeight: "140px",
              padding: "10px",
              boxSizing: "border-box",
              display: "block",
              resize: "vertical",
            }}
          />
        </div>

        {/* Purchase Date */}
        <div style={{ marginBottom: "20px" }}>
          <label
            htmlFor="purchaseDate"
            style={{
              display: "block",
              marginBottom: "8px",
            }}
          >
            Purchase Date
          </label>

          <input
            id="purchaseDate"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ padding: "8px" }}
          />
        </div>

        {/* Car Make and Model */}
        <div style={{ marginBottom: "20px" }}>
          <label
            htmlFor="cars"
            style={{
              display: "block",
              marginBottom: "8px",
            }}
          >
            Car Make and Model
          </label>

          <select
            id="cars"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            style={{
              padding: "8px",
              minWidth: "250px",
            }}
          >
            <option value="">Choose Car Make and Model</option>

            {carmodels.map((car, index) => (
              <option
                key={index}
                value={`${car.CarMake} ${car.CarModel}`}
              >
                {car.CarMake} {car.CarModel}
              </option>
            ))}
          </select>

          {carmodels.length === 0 && (
            <p style={{ color: "red", marginTop: "8px" }}>
              No car models loaded. Please check the car models API.
            </p>
          )}
        </div>

        {/* Car Year */}
        <div style={{ marginBottom: "25px" }}>
          <label
            htmlFor="year"
            style={{
              display: "block",
              marginBottom: "8px",
            }}
          >
            Car Year
          </label>

          <input
            id="year"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            min="2015"
            max="2026"
            placeholder="Enter car year"
            style={{
              padding: "8px",
              width: "150px",
            }}
          />
        </div>

        {/* Submit Button */}
        <button
          type="button"
          className="postreview"
          onClick={postReview}
          disabled={loading}
        >
          {loading ? "Submitting..." : "Post Review"}
        </button>
      </div>
    </div>
  );
};

export default PostReview;
