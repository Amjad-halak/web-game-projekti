from random import randint

def generate_answer(difficulty):
    if difficulty == "Easy":
        return randint(1, 10)
    if difficulty == "Medium":
        return randint(1, 50)
    elif difficulty == "Hard":
        return randint(1, 100)

def attempt(guess, answer):
    if guess == answer:
        return("Correct guess")
    elif guess < answer:
        return("Wrong. Too low!")
    elif guess > answer:
        return("Wrong. Too high!")