import sqlite3
import random

def init_db():
    connection = sqlite3.connect('database.db')

    with open('schema.sql') as f:
        connection.executescript(f.read())

    cur = connection.cursor()

    statuses = ['Available', 'Sold', 'Reserved', 'Not for Sale']
    sizes = ['1200 sq ft', '1500 sq ft', '2000 sq ft', '2400 sq ft']
    prices = ['$50,000', '$65,000', '$85,000', '$105,000']

    # Generate sample 24 plots (e.g. A1 to A12, B1 to B12)
    for row in ['A', 'B', 'C', 'D']:
        for num in range(1, 7):
            plot_num = f"{row}{num}"
            size = random.choice(sizes)
            status = random.choice(statuses)
            price = random.choice(prices)
            desc = "Premium residential plot in Phase 1."
            
            # Make sure we have some predictable statuses for testing
            if plot_num == 'A1': status = 'Available'
            if plot_num == 'A2': status = 'Sold'
            
            # Randomly hide details for some plots
            hide_details = 1 if num % 3 == 0 else 0
            
            cur.execute(
                "INSERT INTO plots (number, size, status, price, description, hide_details) VALUES (?, ?, ?, ?, ?, ?)",
                (plot_num, size, status, price, desc, hide_details)
            )

    connection.commit()
    connection.close()
    print("Database initialized successfully with sample plots!")

if __name__ == '__main__':
    init_db()
