import time

count = 0
start_time = time.time()

while True:
    count += 1
    time.sleep(0.5)

    elapsed = time.time() - start_time

    if elapsed >= 1:
        print(f"Throughput: {count / elapsed:.2f} messages/sec")
        count = 0
        start_time = time.time()