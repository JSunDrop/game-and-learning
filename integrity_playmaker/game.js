
/* Integrity Playmaker — single-file, framework-free web game
 * Audience: youth sport players (ages ~6–12)
 * Focus life skill: INTEGRITY
 * Mechanics: trust meter, decision scenes, stories, quiz, pledge certificate
 * Persistence: localStorage
 *
 * This game adapts modules from the provided document:
 * - Definition of Integrity
 * - Real Stories: Lionel Messi; Paolo Di Canio
 * - Ages 6–9 scenario: "The Lost Whistle" with two decisions
 * - Reflection questions and a practice mini-challenge
 * - 3-question quiz reinforcing honesty & fair play
 */

(function(){
  const $ = (sel, el=document) => el.querySelector(sel);
  const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));

  const state = {
    trust: Number(localStorage.getItem("ip_trust")||50),
    quizScore: Number(localStorage.getItem("ip_quiz")||0),
    finishedQuiz: localStorage.getItem("ip_quiz_done")==="1",
    playerName: localStorage.getItem("ip_name")||"",
  };

  function save(){ 
    localStorage.setItem("ip_trust", String(state.trust));
    localStorage.setItem("ip_quiz", String(state.quizScore));
    localStorage.setItem("ip_quiz_done", state.finishedQuiz ? "1" : "0");
    if(state.playerName) localStorage.setItem("ip_name", state.playerName);
  }

  function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

  const CONTENT = {
    title: "Integrity Playmaker",
    definition: "Being honest and doing the right thing, even when no one is watching.",
    stories:[
      {
        title: "Story 1 — Lionel Messi (Soccer)",
        text: "In 2019, during a match for Barcelona, Lionel Messi showed honesty by telling the referee that the ball had actually come off him before going out. He gave the ball back to the opponent instead of taking an unfair advantage. That day, Messi showed that integrity is worth more than a goal."
      },
      {
        title: "Story 2 — Paolo Di Canio (Soccer)",
        text: "In a Premier League game, Paolo Di Canio caught the ball with his hands to stop play when he saw that the goalkeeper was injured. He chose fair play and another player’s health over a chance to score. FIFA later awarded him the Fair Play prize for this act of integrity."
      }
    ],
    scenario: {
      title: "Ages 6–9 — The Lost Whistle",
      setup: "Nico (7) plays with friends. He kicks the ball and it slightly goes out, but the referee doesn’t see it. Nico thinks: 'Nobody saw it… what do I do?'",
      options:[
        {
          id:"tell",
          label:"Raise his hand and say it went out",
          learn:"Telling the truth shows honesty and courage.",
          consequencePositive:"The referee congratulates Nico and his friends applaud.",
          trustChange:+15,
        },
        {
          id:"stay",
          label:"Stay silent",
          learn:"Keeping quiet damages the team’s trust.",
          consequenceNegative:"His friends look confused and feel less trustful.",
          trustChange:-10,
        }
      ],
      reflect:[
        "How does your team feel when you tell the truth?",
        "What happens if you stay silent?"
      ],
      challenge:"Mini-challenge: Today in practice or in a game, look for a moment to tell the truth even if nobody sees you."
    },
    quiz: [
      {
        q:"If the referee doesn’t see the ball go out, what should you do?",
        options:[
          "Keep quiet so your team benefits",
          "Raise your hand and tell the truth ✅",
          "Keep playing as if nothing happened"
        ],
        correct:1
      },
      {
        q:"When you win a point that isn’t yours, what’s the right thing to do?",
        options:[
          "Take it, a win is a win",
          "Give the point back, even if you lose it ✅",
          "Laugh because you were lucky"
        ],
        correct:1
      },
      {
        q:"If your teammate makes a mistake, what do you do?",
        options:[
          "Tease them",
          "Encourage them to keep going ✅",
          "Ignore them"
        ],
        correct:1
      }
    ]
  };

  // ---- UI helpers ----
  function Progress(value){
    const el = document.createElement("div");
    el.className = "progress";
    const bar = document.createElement("i");
    bar.style.width = clamp(value,0,100)+"%";
    el.appendChild(bar);
    return el;
  }

  function Card(inner){
    const wrap = document.createElement("div");
    wrap.className = "card";
    if(typeof inner === "string"){ wrap.innerHTML = inner; }
    else if(inner instanceof Node){ wrap.appendChild(inner); }
    else if(Array.isArray(inner)){ inner.forEach(n=>wrap.appendChild(n)); }
    return wrap;
  }

  function Button(label, cls="btn btn-primary"){
    const b = document.createElement("button");
    b.className = cls;
    b.textContent = label;
    return b;
  }

  function Spacer(h=8){ const s=document.createElement("div"); s.style.height=h+"px"; return s; }

  // ---- Screens ----
  function render(){
    const app = $("#app");
    app.innerHTML = "";

    const header = Card(`
      <div class="row">
        <div>
          <h1>${CONTENT.title}</h1>
          <p>Play quick scenes, make choices, and grow your <b>Trust Meter</b> by practicing honesty and fair play.</p>
          <div class="flex">
            <span class="pill">Life Skill: Integrity</span>
            <span class="pill">Ages: 6–12</span>
            <span class="pill">Time: 10–15 min</span>
          </div>
        </div>
        <div class="stack">
          <div class="stack">
            <div class="small">Trust Meter</div>
            ${Progress(state.trust).outerHTML}
          </div>
          <div class="grid-2">
            <button class="btn btn-primary" id="playBtn">Play Scenario</button>
            <button class="btn btn-ghost" id="quizBtn">Quiz</button>
          </div>
          <div class="grid-2">
            <button class="btn btn-ghost" id="storiesBtn">Real Stories</button>
            <button class="btn btn-ghost" id="pledgeBtn">Pledge</button>
          </div>
        </div>
      </div>
    `);
    app.appendChild(header);

    const learn = Card(`
      <h2>What is Integrity?</h2>
      <p>${CONTENT.definition}</p>
      <hr/>
      <h2>How to Use</h2>
      <ol>
        <li><b>Play Scenario:</b> Make a choice and watch your Trust Meter change.</li>
        <li><b>Quiz:</b> 3 quick questions to check your understanding.</li>
        <li><b>Real Stories:</b> See how famous players chose integrity.</li>
        <li><b>Pledge:</b> Print a certificate and bring it to practice.</li>
      </ol>
    `);
    app.appendChild(learn);

    $("#playBtn").onclick = showScenario;
    $("#quizBtn").onclick = showQuiz;
    $("#storiesBtn").onclick = showStories;
    $("#pledgeBtn").onclick = showPledge;
  }

  function showStories(){
    const app = $("#app");
    app.innerHTML = "";
    const back = Button("← Back"); back.onclick = render;

    const items = CONTENT.stories.map(s => {
      const el = Card(`<h2>${s.title}</h2><p>${s.text}</p>`);
      return el;
    });

    const wrap = Card([
      (()=>{ const t=document.createElement("div"); t.className="flex"; t.append(back, Spacer(0)); return t; })(),
      (()=>{ const h=document.createElement("h1"); h.textContent="Real Stories of Integrity"; return h; })(),
      ...items
    ]);
    app.appendChild(wrap);
  }

  function showScenario(){
    const app = $("#app");
    app.innerHTML = "";

    const back = Button("← Back"); back.onclick = render;

    const c = CONTENT.scenario;
    const head = Card(`
      <div class="flex">
        ${back.outerHTML}
        <div style="flex:1"></div>
        <span class="badge">Trust Meter</span>
        ${Progress(state.trust).outerHTML}
      </div>
      <h1>${c.title}</h1>
      <p>${c.setup}</p>
    `);
    app.appendChild(head);

    const optionsWrap = document.createElement("div");
    optionsWrap.className = "row";
    c.options.forEach((opt, idx)=>{
      const el = document.createElement("div");
      el.className = "option";
      el.innerHTML = `<h3>${opt.label}</h3>
        <p class="small">${opt.learn}</p>
        <div class="footer">${opt.trustChange>0? "Trust +" + opt.trustChange : "Trust " + opt.trustChange}</div>`;
      el.onclick = ()=>{
        state.trust = clamp(state.trust + opt.trustChange, 0, 100);
        save();
        // feedback
        const fb = Card(`<h2>${opt.trustChange>0? "Great Choice!" : "Let's Reflect"}</h2>
          <p>${opt.consequencePositive || opt.consequenceNegative || ""}</p>
          <div class="stack">
            <div class="small">Trust Meter</div>
            ${Progress(state.trust).outerHTML}
          </div>
          <div class="grid-2">
            <button class="btn btn-primary" id="reflectBtn">Reflection</button>
            <button class="btn btn-ghost" id="againBtn">Try Again</button>
          </div>`);
        const container = Card("");
        container.appendChild(fb);
        app.innerHTML = "";
        app.appendChild(container);
        $("#reflectBtn").onclick = showReflection;
        $("#againBtn").onclick = showScenario;
      };
      optionsWrap.appendChild(el);
    });
    app.appendChild(optionsWrap);
  }

  function showReflection(){
    const app = $("#app"); app.innerHTML = "";
    const back = Button("← Back to Home"); back.onclick = render;

    const q1 = document.createElement("textarea");
    q1.placeholder = CONTENT.scenario.reflect[0];
    q1.rows = 3; q1.style.width="100%"; q1.style.borderRadius="12px"; q1.style.padding="10px";

    const q2 = document.createElement("textarea");
    q2.placeholder = CONTENT.scenario.reflect[1];
    q2.rows = 3; q2.style.width="100%"; q2.style.borderRadius="12px"; q2.style.padding="10px";

    const done = Button("Mark Reflection Done", "btn btn-primary");

    const chal = document.createElement("div");
    chal.className = "badge";
    chal.textContent = CONTENT.scenario.challenge;

    const wrap = Card([
      (()=>{ const d=document.createElement("div"); d.className="flex"; d.append(back); return d; })(),
      (()=>{ const h=document.createElement("h1"); h.textContent="Reflect & Practice"; return h; })(),
      (()=>{ const p=document.createElement("p"); p.textContent="Write your thoughts (not saved to a server—only on this device)."; return p; })(),
      q1, q2, Spacer(6), chal, Spacer(8), done
    ]);
    app.appendChild(wrap);

    done.onclick = ()=>{
      state.trust = clamp(state.trust + 5, 0, 100);
      save();
      alert("Nice work! +5 Trust for thoughtful reflection.");
      render();
    };
  }

  function showQuiz(){
    const app = $("#app");
    app.innerHTML = "";
    const back = Button("← Back"); back.onclick = render;

    let qIndex = 0;
    let score = 0;

    const container = Card("");
    const header = document.createElement("div");
    header.className = "flex";
    const h1 = document.createElement("h1"); h1.textContent = "Integrity Quiz (3 questions)";
    header.append(back, Spacer(0)); 
    container.append(header, h1);

    const qWrap = document.createElement("div");
    container.append(qWrap);

    function drawQuestion(){
      const q = CONTENT.quiz[qIndex];
      qWrap.innerHTML = `<h2>${q.q}</h2>`;
      const grid = document.createElement("div");
      grid.className = "stack";
      q.options.forEach((opt, i)=>{
        const btn = document.createElement("button");
        btn.className = "option";
        btn.textContent = opt.replace(' ✅','');
        btn.onclick = ()=>{
          if(i === q.correct){
            btn.classList.add("correct");
            score += 1;
          } else {
            btn.classList.add("wrong");
          }
          setTimeout(()=>{
            qIndex += 1;
            if(qIndex < CONTENT.quiz.length){
              drawQuestion();
            }else{
              finish();
            }
          }, 450);
        };
        grid.appendChild(btn);
      });
      qWrap.appendChild(grid);
    }

    function finish(){
      state.quizScore = score;
      state.finishedQuiz = true;
      // Trust reward for mastery
      const delta = score*10;
      state.trust = clamp(state.trust + delta, 0, 100);
      save();

      const done = Card(`
        <h2>Results</h2>
        <p>You scored <b>${score}/3</b>. Trust +${delta}!</p>
        <div class="stack">
          <div class="small">Trust Meter</div>
          ${Progress(state.trust).outerHTML}
        </div>
        <div class="grid-2">
          <button id="toPledge" class="btn btn-primary">Make Integrity Pledge</button>
          <button id="backHome" class="btn btn-ghost">Back to Home</button>
        </div>
      `);
      const app = $("#app"); app.innerHTML = ""; app.appendChild(done);
      $("#backHome").onclick = render;
      $("#toPledge").onclick = showPledge;
    }

    drawQuestion();
    app.appendChild(container);
  }

  function showPledge(){
    const app = $("#app"); app.innerHTML = "";
    const back = Button("← Back"); back.onclick = render;

    const nameInput = document.createElement("input");
    nameInput.type = "text"; nameInput.placeholder = "Type your first name…";
    nameInput.value = state.playerName || "";
    nameInput.style.padding = "12px"; nameInput.style.borderRadius="10px"; nameInput.style.width="100%";

    const downloadBtn = Button("Download Pledge Certificate (PNG)", "btn btn-primary");
    downloadBtn.style.width = "100%";

    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 800;
    canvas.style.width="100%"; canvas.style.borderRadius="16px"; canvas.style.border="1px solid #e5e7eb";

    function drawCert(){
      const ctx = canvas.getContext("2d");
      // background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0,0,1200,800);
      // border
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 10;
      ctx.strokeRect(20,20,1160,760);
      // title
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 64px system-ui, -apple-system, Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Integrity Pledge", 600, 160);
      // name
      ctx.font = "28px system-ui, -apple-system, Segoe UI";
      ctx.fillText("This certifies that", 600, 250);
      ctx.font = "bold 54px system-ui, -apple-system, Segoe UI";
      ctx.fillText(state.playerName || "________________", 600, 320);
      // body
      ctx.font = "26px system-ui, -apple-system, Segoe UI";
      const text = "promises to practice honesty, fairness, and doing the right thing — even when no one is watching.";
      wrapText(ctx, text, 600, 400, 900, 36);
      // trust meter bar
      const tm = clamp(state.trust,0,100);
      ctx.fillStyle = "#64748b"; ctx.fillRect(300, 560, 600, 20);
      ctx.fillStyle = "#22c55e"; ctx.fillRect(300, 560, 6*tm, 20);
      ctx.fillStyle = "#0f172a"; ctx.font = "22px system-ui"; ctx.textAlign="center";
      ctx.fillText("Trust Meter: "+tm+" / 100", 600, 600);
      // sign
      ctx.textAlign="left";
      ctx.font = "20px system-ui";
      ctx.fillText("Coach / Parent Signature: ______________________", 300, 680);
      ctx.fillText("Date: ____________", 300, 720);
    }

    function wrapText(ctx, text, x, y, maxWidth, lineHeight){
      const words = text.split(" ");
      let line = "";
      for(let n=0; n<words.length; n++){
        const testLine = line + words[n] + " ";
        const metrics = ctx.measureText(testLine);
        if(metrics.width > maxWidth && n>0){
          ctx.fillText(line, x, y);
          line = words[n] + " ";
          y += lineHeight;
        }else{
          line = testLine;
        }
      }
      ctx.fillText(line, x, y);
    }

    drawCert();

    const savePng = ()=>{
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = "integrity_pledge.png";
      a.click();
    };

    nameInput.addEventListener("input", (e)=>{
      state.playerName = e.target.value;
      save();
      drawCert();
    });

    downloadBtn.onclick = savePng;

    const wrap = Card([
      (()=>{ const d=document.createElement("div"); d.className="flex"; d.append(back); return d; })(),
      (()=>{ const h=document.createElement("h1"); h.textContent="Integrity Pledge"; return h; })(),
      (()=>{ const p=document.createElement("p"); p.textContent="Type your name and download a printable certificate."; return p; })(),
      nameInput, canvas, downloadBtn
    ]);
    app.appendChild(wrap);
  }

  // bootstrap
  render();
})();
