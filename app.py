from flask import Flask, render_template ,session , request

app = Flask(__name__, template_folder="static")
app.secret_key = "arcadia"

@app.route("/")
@app.route("/games", methods=["GET", "POST"])

def games_page():
    return render_template("games.html")

@app.route("/how to play" , methods=["GET", "POST"])
@app.route("/how_to", methods=["GET", "POST"])

def ohjeet_page():
    return render_template("how_to.html")

@app.route("/amjadGame")

def amjad_game_page():
    return render_template("amjadGame.html")

if __name__ == "__main__":
    app.run(debug=True ,port=5001)


@app.route('/')
def index():
    return render_template('index.html')

@app.route('/menu', methods=['POST', 'GET'])
def mainmenu():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        if username:
            session['username'] = username
    return render_template('mainmenu.html')

if __name__ == '__main__':
    app.run(debug=True)
    
