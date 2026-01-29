const pages = {
  game: document.getElementById('page-game'),
  ranks: document.getElementById('page-ranks')
};
const links={game:document.getElementById('link-game'),ranks:document.getElementById('link-ranks')};
function route(){const h=location.hash.replace('#','')||'game';document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.querySelectorAll('nav a').forEach(a=>a.classList.remove('active'));document.getElementById('page-'+h).classList.add('active');document.getElementById('link-'+h).classList.add('active');if(h==='ranks')renderLeaderboard()}
window.addEventListener('hashchange',route);

const boardEl=document.getElementById('board');
const timeEl=document.getElementById('time');
const minesEl=document.getElementById('mines');
const flagsEl=document.getElementById('flags');
const endMsg=document.getElementById('endMsg');
const diffSel=document.getElementById('difficulty');

let rows,cols,minesCount,board,revealed,flags,started,timer,startTime,gameOver;
const DIFFS={easy:{r:9,c:9,m:10},medium:{r:16,c:16,m:40},hard:{r:16,c:30,m:99}};

function newGame(){const d=DIFFS[diffSel.value];rows=d.r;cols=d.c;minesCount=d.m;board=Array.from({length:rows},()=>Array(cols).fill(0));revealed=new Set();flags=new Set();started=false;gameOver=false;timeEl.textContent='0.0s';flagsEl.textContent='0';minesEl.textContent=minesCount;endMsg.textContent='';endMsg.className='end';clearInterval(timer);drawBoard()}

function placeMines(safe){let p=0;while(p<minesCount){let i=Math.floor(Math.random()*rows*cols);if(i===safe)continue;let r=Math.floor(i/cols),c=i%cols;if(board[r][c]==='M')continue;board[r][c]='M';p++}
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(board[r][c]==='M')continue;let n=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){let rr=r+dr,cc=c+dc;if(rr>=0&&rr<rows&&cc>=0&&cc<cols&&board[rr][cc]==='M')n++}board[r][c]=n}}

function drawBoard(){boardEl.innerHTML='';boardEl.style.gridTemplateColumns=`repeat(${cols},30px)`;for(let i=0;i<rows*cols;i++){let cell=document.createElement('div');cell.className='cell';cell.oncontextmenu=e=>{e.preventDefault();toggleFlag(i)};cell.onclick=()=>reveal(i);boardEl.appendChild(cell)}}

function startTimer(){startTime=performance.now();timer=setInterval(()=>{timeEl.textContent=((performance.now()-startTime)/1000).toFixed(1)+'s'},100)}

function reveal(i){if(gameOver||flags.has(i)||revealed.has(i))return;let r=Math.floor(i/cols),c=i%cols;let el=boardEl.children[i];if(!started){placeMines(i);started=true;startTimer()}revealed.add(i);el.classList.add('revealed');if(board[r][c]==='M'){el.textContent='💣';el.classList.add('mine');lose();return}let n=board[r][c];if(n>0){el.textContent=n;el.classList.add('n'+n)}else flood(i);checkWin()}

function flood(i){let stack=[i];while(stack.length){let x=stack.pop();let r=Math.floor(x/cols),c=x%cols;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){let rr=r+dr,cc=c+dc;if(rr<0||rr>=rows||cc<0||cc>=cols)continue;let ni=rr*cols+cc;if(revealed.has(ni)||flags.has(ni))continue;revealed.add(ni);let el=boardEl.children[ni];el.classList.add('revealed');let v=board[rr][cc];if(v===0)stack.push(ni);else if(v!=='M'){el.textContent=v;el.classList.add('n'+v)}}}}

function toggleFlag(i){if(gameOver||revealed.has(i))return;let el=boardEl.children[i];if(flags.has(i)){flags.delete(i);el.textContent='';el.classList.remove('flag')}else{flags.add(i);el.textContent='🚩';el.classList.add('flag')}flagsEl.textContent=flags.size}

function lose(){gameOver=true;clearInterval(timer);endMsg.textContent='Game Over';endMsg.classList.add('bad');for(let i=0;i<rows*cols;i++){let r=Math.floor(i/cols),c=i%cols;if(board[r][c]==='M'){let el=boardEl.children[i];el.textContent='💣';el.classList.add('mine')}}}

function win(){gameOver=true;clearInterval(timer);let t=((performance.now()-startTime)/1000).toFixed(2);endMsg.textContent='You Win!';endMsg.classList.add('good');saveScore(diffSel.value,parseFloat(t))}
function checkWin(){if(revealed.size===rows*cols-minesCount)win()}

// simple local leaderboard
const KEY='ms_scores';
function loadScores(){return JSON.parse(localStorage.getItem(KEY)||'[]')}
function saveScore(diff,time){let s=loadScores();s.push({name:document.getElementById('playerName').value||'Anon',diff,time});localStorage.setItem(KEY,JSON.stringify(s))}
function renderLeaderboard(){let body=document.getElementById('leaderbody');body.innerHTML='';loadScores().sort((a,b)=>a.time-b.time).slice(0,20).forEach((s,i)=>{let tr=document.createElement('tr');tr.innerHTML=`<td>${i+1}</td><td>${s.name}</td><td>${s.diff}</td><td>${s.time.toFixed(2)}s</td>`;body.appendChild(tr)})}

document.getElementById('newGame').onclick=newGame;
newGame();route();