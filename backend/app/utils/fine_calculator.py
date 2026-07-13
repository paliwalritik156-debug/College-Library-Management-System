from datetime import datetime, timedelta
import math

FINE_RATE_PER_DAY = 10  # ₹10 per day
ALLOWED_DAYS = 15       # 15-day loan period

def calculate_due_date(issue_date: datetime = None) -> datetime:
    if issue_date is None:
        issue_date = datetime.utcnow()
    return issue_date + timedelta(days=ALLOWED_DAYS)

def calculate_fine(due_date: datetime, return_date: datetime = None) -> int:
    check_date = return_date if return_date else datetime.utcnow()
    
    # Normalize to midnight
    check_date = check_date.replace(hour=0, minute=0, second=0, microsecond=0)
    if isinstance(due_date, datetime):
        due = due_date.replace(hour=0, minute=0, second=0, microsecond=0)
    else:
        # Fallback if due_date is string
        due = datetime.fromisoformat(str(due_date).replace("Z", "+00:00")).replace(hour=0, minute=0, second=0, microsecond=0)
    
    diff = check_date - due
    if diff.days <= 0:
        return 0
    
    return diff.days * FINE_RATE_PER_DAY

def determine_status(due_date: datetime, current_status: str) -> str:
    if current_status == "returned":
        return "returned"
    
    if isinstance(due_date, str):
        due = datetime.fromisoformat(due_date.replace("Z", "+00:00"))
    else:
        due = due_date
        
    now = datetime.utcnow()
    return "overdue" if now > due else "issued"
