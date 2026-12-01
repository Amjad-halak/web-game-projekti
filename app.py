from flask import Flask, render_template, session

app = Flask(__name__, template_folder="static")
app.secret_key = "arcadia"

@app.route("/")
@app.route("/games", methods=["GET", "POST"])

def games_page():
    return render_template("games.html")

@app.route("/how to play" , methods=["GET", "POST"])
@app.route("/how_to", methods=["GET", "POST"])

def ohjeet_page():
    return render_template("how to play.html")

@app.route("/amjadGame")

def amjad_game_page():
    return render_template("amjadGame.html")

if __name__ == "__main__":
    app.run(debug=True ,port=5001)

