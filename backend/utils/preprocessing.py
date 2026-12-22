import re


def clean(t):
    t = t.lower()
    t = re.sub(r'http\S+', ' ', t)
    t = re.sub(r'@\w+', ' ', t)
    t = t.replace('#', ' ')
    t = re.sub(r'[^a-z\s]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()
