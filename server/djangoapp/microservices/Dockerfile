FROM python:3.9.18-slim-bookworm

WORKDIR /python-docker

COPY requirements.txt requirements.txt
RUN pip3 install -r requirements.txt

COPY . .

RUN mkdir -p /usr/share/nltk_data/sentiment
RUN cp sentiment/vader_lexicon.zip /usr/share/nltk_data/sentiment/

ENV NLTK_DATA=/usr/share/nltk_data

EXPOSE 5000

CMD ["python3", "-m", "flask", "run", "--host=0.0.0.0", "--port=5000"]