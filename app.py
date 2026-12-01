from flask import Flask , send_from_directory

app = Flask(__name__)
@app.route("/")
@app.route("/games")

def games_page():
    return send_from_directory("static" , "games.html")

@app.route("/ohjeet")

def ohjeet_page():
    return send_from_directory("static" , "ohjeet.html")

@app.route("/amjadGame")

def amjad_game_page():
    return send_from_directory("static" , "amjadGame.html")

if __name__ == "__main__":
    app.run(debug=True ,port=5001)

