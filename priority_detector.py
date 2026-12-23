
def detect_priority(complaint):

    complaint = complaint.lower()

    # High priority: electrical and safety risks
    if ("electrical sparks" in complaint
        or "sparking" in complaint
        or "sparks" in complaint
        or "gas leakage" in complaint
        or "gas leak" in complaint
        or "water leakage near electrical" in complaint
        or "water leakage near electric" in complaint
        or "water near electrical" in complaint
        or "water near electric" in complaint
        or "leakage beside electrical" in complaint
        or "server overheating" in complaint):

        return "High"

    # Medium priority
    elif "water leakage" in complaint:
        return "Medium"

    elif "air conditioner" in complaint:
        return "Medium"

    # Low priority
    elif "broken chair" in complaint:
        return "Low"

    elif "paint damage" in complaint:
        return "Low"

    # Unknown complaints
    else:
        return "Needs Review"


if __name__ == "__main__":
    complaint = input("Enter your complaint: ")
    priority = detect_priority(complaint)
    print("Detected Priority:", priority)
