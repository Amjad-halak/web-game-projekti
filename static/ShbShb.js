document.addEventListener("DOMContentLoaded", function () {

    // اعداد كل مستويات الصعوبه (عدد المربعات , الاعمده , تسلسل ، سرعه ، وقت )
    const ASETUKSET = {
        easy:   { pads: 4, cols: 2, lengths: [3, 4, 5], speed: 650, time: 12, points: 10 },
        medium: { pads: 6, cols: 3, lengths: [4, 5, 6], speed: 550, time: 11, points: 20 },
        hard:   { pads: 8, cols: 4, lengths: [5, 6, 8], speed: 450, time: 10, points: 30 }
    };

    const vaikeus = (localStorage.getItem("selectedDifficulty") || "medium").toLowerCase();
    const asetus = ASETUKSET[vaikeus];

    const vaikeusTeksti  = document.getElementById("chosen-diff");
    const kierrosTeksti  = document.getElementById("round");
    const sydametTeksti  = document.getElementById("hearts");
    const aikaTeksti     = document.getElementById("timer");
    const tilaTeksti     = document.getElementById("status");
    const aloitaNappi    = document.getElementById("start-btn");
    const pisteetTeksti  = document.getElementById("player-score");

    const kissaLaatikko  = document.getElementById("cat-box");
    const kissaNaama     = document.getElementById("cat-face");
    const kissaNukkuu    = document.getElementById("cat-sleep");
    const kissaIloinen   = document.getElementById("cat-happy");
    const kissaVihainen  = document.getElementById("cat-angry");
    const kissaHeraa     = document.getElementById("cat-wake");

    const pelilauta      = document.querySelector(".board");
    const kaikkiRuudut   = document.querySelectorAll(".pad");

    const loppuRuutu     = document.getElementById("overlay");
    const loppuOtsikko   = document.getElementById("overlay-title");
    const loppuTeksti    = document.getElementById("overlay-text");
    const uudestaanNappi = document.getElementById("again-btn");

    const kissaVaroitus  = document.getElementById("cat-warning");
    const varoitusNappi  = document.getElementById("warning-btn");

    const pelaajaNimi    = document.body.dataset.user || localStorage.getItem("nickname") || "pelaaja";

    vaikeusTeksti.textContent = vaikeus.toUpperCase();
    pelilauta.style.setProperty("--cols", asetus.cols);

    // هون ببساطه مناخذ متغير asetus  > الي هوو بيقرا الصعوبه
    // ومنشوف ع حسب هي الصعوبه كم لازم يكون pads و مننقلهم يدويا ب if lause
    let napit = [];

    if (asetus.pads === 4) {
        napit = [kaikkiRuudut[0], kaikkiRuudut[1], kaikkiRuudut[2], kaikkiRuudut[3]];
        kaikkiRuudut[4].style.display = "none";
        kaikkiRuudut[5].style.display = "none";
        kaikkiRuudut[6].style.display = "none";
        kaikkiRuudut[7].style.display = "none";
    } else if (asetus.pads === 6) {
        napit = [kaikkiRuudut[0], kaikkiRuudut[1], kaikkiRuudut[2], kaikkiRuudut[3], kaikkiRuudut[4], kaikkiRuudut[5]];
        kaikkiRuudut[6].style.display = "none";
        kaikkiRuudut[7].style.display = "none";
    } else {
        napit = [kaikkiRuudut[0], kaikkiRuudut[1], kaikkiRuudut[2], kaikkiRuudut[3], kaikkiRuudut[4], kaikkiRuudut[5], kaikkiRuudut[6], kaikkiRuudut[7]];
    }
    //هوون متغيرات شاشه اللعبه 
    let kierros = 0;
    let sydamet = 3;
    let sarja = [];
    let pelaajanAskel = 0;
    let pelaajanVuoro = false;
    let valotPaalla = false;
    let ajastin = null;
    let aikaaJaljella = asetus.time;

    // هي لجلب النقاط تبع الاعب من السيرفر 
    async function haePisteet() {
        const vastaus = await fetch("/api/player", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nickname: pelaajaNimi })
        });

        const data = await vastaus.json();
        pisteetTeksti.textContent = data.total_score + " pts";
    }
    haePisteet();   //نستدعي مباشره لحتي تظهر النقاط اول ما يفتح الصفحه 

//kissa muoto //

                    // هون منغير شكل القطه حسب الحاله 
                    // الاستدعاي بصير مع وقت اللعب وحسب الحاله (بدالات تانيه )

                function vaihdaKissa(tila) {
                    kissaNukkuu.classList.remove("active");
                    kissaIloinen.classList.remove("active");
                    kissaVihainen.classList.remove("active");
                    kissaHeraa.classList.remove("active");

                    if (tila === "sleep") kissaNukkuu.classList.add("active");
                    if (tila === "happy") kissaIloinen.classList.add("active");
                    if (tila === "angry") kissaVihainen.classList.add("active");
                    if (tila === "wake")  kissaHeraa.classList.add("active");
                }

                    // هون بنهز راس القطه  او بوقف  حسب لحاله لمده 0.4 ثواني 
                    // منجيب shake من shbshb.css
                    // الاستدعاي بصير مع وقت اللعب وحسب الحاله (بدالات تانيه )

                function ravistaKissaa() {
                    kissaLaatikko.classList.add("shake");

                    function lopetaRavistus() {
                        kissaLaatikko.classList.remove("shake");
                    }
                    setTimeout(lopetaRavistus, 400);
                }

                    // هي لتغير شكل الماوس للشبشب 
                function laimaytaKursori() {
                    document.body.classList.add("smacking");
                    // وقت يضرب بتفعل الشكل ال 2 
                    function palautaKursori() {
                        document.body.classList.remove("smacking");
                    }
                    setTimeout(palautaKursori, 150);
                }


     //هي الداله لاتظهر عدد القلوب وعدد الجولات 
function paivitaNaytto() {
    kierrosTeksti.textContent = "Round " + (kierros + 1) + "/3";

    if (sydamet === 3) sydametTeksti.textContent = "❤️❤️❤️";
    else if (sydamet === 2) sydametTeksti.textContent = "❤️❤️";
    else if (sydamet === 1) sydametTeksti.textContent = "❤️";
    else sydametTeksti.textContent = "💔";
}

    // هي وظيفتهي تهد الكود شوي مشان ما يشتغلو كل المربعات سوا 
    // الاستدعاي بصير مع وقت اللعب وحسب الحاله (بدالات تانيه )
    function odota(aika) {
        function ajastus(valmis) {
            setTimeout(valmis, aika);
        }
        return new Promise(ajastus);
    }


    // هي ببساطه ارقام عشوايي للمربع الي ح يضيي خلال اللعب بشكل عشوايي 
function luoSarja(pituus) {
        let lista = [];

        if (pituus === 3) {
            lista = [
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length)
            ];
        } else if (pituus === 4) {
            lista = [
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length)
            ];
        } else if (pituus === 5) {
            lista = [
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length)
            ];
        } else if (pituus === 6) {
            lista = [
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length)
            ];
        } else {
            lista = [
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length),
                Math.floor(Math.random() * napit.length)
            ];
        }

        return lista;
    }

    // تضييي مربع واحد بعدها بتطفيه بعد  > kesto
    function valaiseRuutu(indeksi, kesto) {
        const ruutu = napit[indeksi];
        ruutu.classList.add("lit");
        setTimeout(function () {
            ruutu.classList.remove("lit");
        }, kesto);
    }


// peli alkaa
                        // هي الداله بتدير اللعبه 
                        // 1)تولد لتسلسل العشوايي sarja = luoSarja(pituus);
                        // 2)تعرض الالوان بلترتيب 
                        // 3) تعطي الدور للاعب وتبلش الوقت 
                        async function aloitaKierros() {
                            clearInterval(ajastin);
                            pelaajanVuoro = false;
                            valotPaalla = true;
                            pelaajanAskel = 0;
                            document.body.classList.remove("smash");
                            aloitaNappi.disabled = true;

                            paivitaNaytto();
                            vaihdaKissa("sleep");
                            tilaTeksti.textContent = "Zzz... Watch the lights!";
                            aikaTeksti.textContent = "--";

                            const pituus = asetus.lengths[kierros];
                            sarja = luoSarja(pituus);

                            await odota(700);

                            for (let i = 0; i < sarja.length; i++) {
                                if (!valotPaalla) return;
                                valaiseRuutu(sarja[i], asetus.speed * 0.65);
                                await odota(asetus.speed);
                            }

                            valotPaalla = false;
                            pelaajanVuoro = true;
                            document.body.classList.add("smash");
                            tilaTeksti.textContent = "SMASH IN ORDER!";
                            aloitaAjastin();
                        }

                        // 1) هي بتشغل موقت العد التنازلي
                        // 2)وتحذره وقت يضل 3 ثواني  
                        // 3)وإذا انتهى الوقت يخسر قلباً
                        function aloitaAjastin() {
                            clearInterval(ajastin);
                            aikaaJaljella = asetus.time;
                            aikaTeksti.textContent = aikaaJaljella + "s";

                            ajastin = setInterval(function () {
                                aikaaJaljella--;
                                aikaTeksti.textContent = aikaaJaljella + "s";

                                if (aikaaJaljella === 3 && pelaajanVuoro) {
                                    vaihdaKissa("wake");
                                    tilaTeksti.textContent = "Hurry! Shbshb is waking up!";
                                }

                                if (aikaaJaljella <= 0) {
                                    clearInterval(ajastin);
                                    vaaraLiike("Time is up! Shbshb woke up!");
                                }
                            }, 1000);
                        }
                        

                        // هون منقارن ضغط اللاعب مع الترتيب الصح 

                        for (let i = 0; i < napit.length; i++) {
                            napit[i].addEventListener("click", function () {
                                laimaytaKursori();

                                if (!pelaajanVuoro) return;

                                valaiseRuutu(i, 220);

                                if (i === sarja[pelaajanAskel]) {
                                    pelaajanAskel++;
                                    vaihdaKissa("happy");
                                    tilaTeksti.textContent = "Nice hit! (" + pelaajanAskel + "/" + sarja.length + ")";

                                    if (pelaajanAskel === sarja.length) {
                                        clearInterval(ajastin);
                                        pelaajanVuoro = false;
                                        document.body.classList.remove("smash");

                                        if (kierros < 2) {
                                            kierros++;
                                            tilaTeksti.textContent = "Round cleared! Get ready...";
                                            setTimeout(aloitaKierros, 1200);
                                        } else {
                                            voitaPeli();
                                        }
                                    }
                                } else {
                                    clearInterval(ajastin);
                                    vaaraLiike("Wrong pad! -1 ❤️");
                                }
                            });
                        }

                        kissaNaama.addEventListener("click", function () {
                            laimaytaKursori();
                            ravistaKissaa();
                            clearInterval(ajastin);
                            pelaajanVuoro = false;
                            valotPaalla = false;
                            document.body.classList.remove("smash");

                            vaihdaKissa("angry");
                            kissaVaroitus.classList.remove("hidden");
                        });

                        varoitusNappi.addEventListener("click", function () {
                            kissaVaroitus.classList.add("hidden");
                            aloitaKierros();
                        });

// peli lopu osa 

                // هي وقت الاعب ضغط ع مربع غلط او انتهي وقته               
            function vaaraLiike(viesti) {
                pelaajanVuoro = false;
                document.body.classList.remove("smash");
                sydamet--;
                paivitaNaytto();
                vaihdaKissa("angry");
                ravistaKissaa();

                if (sydamet <= 0) {
                    loppuOtsikko.textContent = "GAME OVER!";
                    loppuTeksti.textContent = "Shbshb is angry and wide awake! Try again.";
                    loppuRuutu.classList.remove("hidden");
                    aloitaNappi.disabled = false;
                } else {
                    tilaTeksti.textContent = viesti + " Watch again...";
                    setTimeout(aloitaKierros, 1500);
                }
            }


            //وقت الاعب يفوز برفع نقاطك علي flask  
            // وبتزيد نقاطك 
            function voitaPeli() {
                vaihdaKissa("happy");
                tilaTeksti.textContent = "YOU WON!";
                aloitaNappi.disabled = false;

                fetch("/api/score", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        nickname: pelaajaNimi,
                        game: "game1",
                        difficulty: vaikeus,
                        won: true
                    })
                })
                .then(function (res) { return res.json(); })
                .then(function (data) {
                    if (pisteetTeksti && data.total_score !== undefined) {
                        pisteetTeksti.textContent = data.total_score + " pts";
                    }
                });

                loppuOtsikko.textContent = "VICTORY! 🎉";
                loppuTeksti.textContent = "You kept Shbshb happy on " + vaikeus.toUpperCase() + " (+" + asetus.points + " pts)!";
                loppuRuutu.classList.remove("hidden");
            }

                // بدي لعبه جديد وتصفير كل الاعدادات 
            function uusiPeli() {
                kierros = 0;
                sydamet = 3;
                paivitaNaytto();
                loppuRuutu.classList.add("hidden");
                kissaVaroitus.classList.add("hidden");
                aloitaKierros();
            }

            aloitaNappi.addEventListener("click", uusiPeli);
            uudestaanNappi.addEventListener("click", uusiPeli);
        });