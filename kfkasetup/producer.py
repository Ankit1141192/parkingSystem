from kafka import KafkaProducer
import time
import json
import random

producer = KafkaProducer(
    bootstrap_servers='localhost:9092',
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

i = 0

while True:
    message = {
        "id": i,
        "value": random.randint(1, 1000),
        "timestamp": time.time()
    }

    producer.send("throughput-test", message)
    print(f"Sent: {message}")

    i += 1
    time.sleep(0.01)  # adjust speed