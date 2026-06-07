from kafka import KafkaConsumer
import json
import time
import csv

consumer = KafkaConsumer(
    "throughput-test",
    bootstrap_servers='localhost:9092',
    auto_offset_reset='earliest',
    enable_auto_commit=True,
    value_deserializer=lambda v: json.loads(v.decode('utf-8'))
)

count = 0
start_time = time.time()

# CSV logging
file = open("throughput_log.csv", "w", newline="")
writer = csv.writer(file)
writer.writerow(["timestamp", "messages_per_second"])

for msg in consumer:
    count += 1

    current_time = time.time()
    elapsed = current_time - start_time

    if elapsed >= 1:   # every 1 second calculate throughput
        mps = count / elapsed
        print(f"Throughput: {mps:.2f} messages/sec")

        writer.writerow([current_time, mps])
        file.flush()

        count = 0
        start_time = current_time