import time
import random
import json

i = 0

while True:
    message = {
        "id": i,
        "value": random.randint(1, 1000),
        "timestamp": time.time()
    }

    print("Sent:", json.dumps(message))

    i += 1
    time.sleep(0.5)