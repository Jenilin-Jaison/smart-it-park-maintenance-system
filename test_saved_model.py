import joblib

model = joblib.load("priority_model.pkl")
vectorizer = joblib.load("tfidf_vectorizer.pkl")

complaints = [
    "Smoke coming from electrical socket",
    "Office air conditioner is cooling poorly",
    "Office chair has a loose armrest"
]

for complaint in complaints:

    complaint_vector = vectorizer.transform([complaint])
    prediction = model.predict(complaint_vector)[0]

    print("Complaint:", complaint)
    print("Predicted Priority:", prediction)
    print("--------------------------")