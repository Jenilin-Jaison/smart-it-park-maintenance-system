
# Training data: Sample maintenance complaints

complaints = [
    "Electrical sparks in office",
    "Gas leakage in room",
    "Water leakage near electric panel",
    "Server overheating",
    "Water leakage in bathroom",
    "Air conditioner not working",
    "Broken chair in office",
    "Paint damage on wall",
    "Dustbin is damaged",
    "Office light is not working",
    "Internet connection is slow",
    "Water tap is leaking",
    "Smoke coming from electrical socket",
    "Water dripping from ceiling",
    "Office desk is broken",
    "Server room temperature is rising",
    "Bathroom floor is wet",
    "Wall paint is peeling","Electric wire is exposed in office",
"Smoke detected in server room",
"Burning smell from electrical equipment",
"Main power panel is overheating",

"Water pipe is leaking in corridor",
"Air conditioner is making noise",
"Office fan is not working",
"Washroom tap is dripping",

"Office table drawer is broken",
"Chair cushion is torn",
"Wall has minor scratches",
"Dustbin lid is missing",    "Electrical wire is sparking near workstation",
    "Fire alarm is activated in office",
    "Water entered the electrical control room",
    "Power socket is emitting smoke",
    "Strong gas smell in kitchen",

    "Air conditioner filter needs cleaning",
    "Corridor light is flickering",
    "Water dispenser is not working",
    "Bathroom flush is not working",
    "Office printer is not working",

    "Office cupboard handle is broken",
    "Meeting room chair is scratched",
    "Window curtain is torn",
    "Notice board is damaged",
    "Office wall has minor scratches",    "Flames coming from electrical switchboard",
    "Electric shock felt near office equipment",
    "Gas cylinder is leaking in kitchen",
    "Water flooding near server power supply",
    "Burning smell from main electrical panel",
    "Exposed live wire near office entrance",
    "Smoke coming from computer power supply",
    "Electrical short circuit in meeting room",
    "Fire detected near server equipment",
    "Water entering the main electrical room",    "Office air conditioner is cooling poorly",
    "Water dripping from bathroom ceiling",
    "Corridor lights are not working",
    "Washroom drainage is blocked",
    "Office ceiling fan is making noise",
    "Internet connection keeps disconnecting",
    "Water purifier is not functioning",
    "Office door lock is difficult to operate",
    "Restroom hand dryer is not working",
    "Meeting room projector is not working",    "Office chair has a loose armrest",
    "Small scratch on office desk",
    "Dustbin needs a replacement lid",
    "Notice board has a minor crack",
    "Meeting room curtain is torn",
    "Office wall has a small paint stain",
    "Cabinet handle is slightly loose",
    "Table surface has minor scratches",
    "Chair wheels are slightly damaged",
    "Small decorative panel is loose"
]

# Priority labels

priorities = [
    "High", "High", "High", "High",
    "Medium", "Medium", "Low", "Low",
    "Low", "Medium", "Medium", "Medium",
    "High", "Medium", "Low", "High",
    "Medium", "Low","High",
"High",
"High",
"High",

"Medium",
"Medium",
"Medium",
"Medium",

"Low",
"Low",
"Low",
"Low",    "High", "High", "High", "High", "High",
    "Medium", "Medium", "Medium", "Medium", "Medium",
    "Low", "Low", "Low", "Low", "Low",    "High", "High", "High", "High", "High",
    "High", "High", "High", "High", "High",

    "Medium", "Medium", "Medium", "Medium", "Medium",
    "Medium", "Medium", "Medium", "Medium", "Medium",

    "Low", "Low", "Low", "Low", "Low",
    "Low", "Low", "Low", "Low", "Low"
]
print("Total complaints:", len(complaints))
print("Total priority labels:", len(priorities))

if len(complaints) != len(priorities):
    raise ValueError("Complaint and priority counts do not match!")

print("Dataset verification successful!")

print("Total complaints:", len(complaints))
print("Total priority labels:", len(priorities))

# Import libraries

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import accuracy_score
from sklearn.metrics import confusion_matrix

# Step 1: Split original data

complaints_train, complaints_test, y_train, y_test = train_test_split(
    complaints,
    priorities,
    test_size=0.2,
    random_state=42
)

print("Training samples:", len(complaints_train))
print("Testing samples:", len(complaints_test))

# Step 2: Convert text into numerical features

vectorizer = TfidfVectorizer()

X_train = vectorizer.fit_transform(complaints_train)
X_test = vectorizer.transform(complaints_test)

print("TF-IDF conversion completed!")

# Step 3: Create and train model

model = MultinomialNB()

model.fit(X_train, y_train)

print("Machine Learning model trained successfully!")

# Step 4: Evaluate model

test_predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, test_predictions)
from sklearn.metrics import classification_report

print("\nClassification Report:")

print(classification_report(
    y_test,
    test_predictions,
    labels=["High", "Medium", "Low"],
    zero_division=0
))

print("Actual priorities:", y_test)
print("Predicted priorities:", list(test_predictions))
print("Model Accuracy:", round(accuracy * 100, 2), "%")

# Step 5: Test new complaints

new_complaints = [
    "Sparks coming from office switch",
    "Bathroom water tap is leaking",
    "Office chair is damaged"
]

new_X = vectorizer.transform(new_complaints)

predictions = model.predict(new_X)
probabilities = model.predict_proba(new_X)

for complaint, priority, probability in zip(
    new_complaints, predictions, probabilities
):
    confidence = max(probability) * 100

    print("Complaint:", complaint)
    print("Predicted Priority:", priority)
    print("Confidence:", round(confidence, 2), "%")
    print("--------------------------")
    # Create confusion matrix

cm = confusion_matrix(
    y_test,
    test_predictions,
    labels=["High", "Medium", "Low"]
)

print("\nConfusion Matrix:")
print(cm)
import joblib

# Save the trained model
joblib.dump(model, "priority_model.pkl")

# Save the TF-IDF vectorizer
joblib.dump(vectorizer, "tfidf_vectorizer.pkl")

print("Model saved successfully!")
print("Vectorizer saved successfully!")