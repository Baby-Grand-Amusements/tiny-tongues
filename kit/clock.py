"""Time left in the contest. Usage: python3 kit/clock.py"""
import pathlib, time
f = pathlib.Path(__file__).with_name("start.txt")
if not f.exists():
    print("The clock has not started.")
else:
    m = (time.time() - float(f.read_text())) / 60
    print(f"{m:.0f} min gone, {90 - m:.0f} left" if m < 90 else "TIME. Stop work and hand in what you have.")
