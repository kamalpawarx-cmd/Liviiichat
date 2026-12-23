const express=require("express"),http=require("http"),path=require("path"),helmet=require("helmet"),rateLimit=require("express-rate-limit");
const {Server}=require("socket.io");
const app=express();app.disable("x-powered-by");app.use(helmet({contentSecurityPolicy:false}));app.use(rateLimit({windowMs:60000,max:120}));app.use(express.static(path.join(__dirname,"public")));
const server=http.createServer(app),io=new Server(server);
const users=new Map(),queues=new Map([["13-15",[]],["16-17",[]]]),rooms=["General","Gaming","Music","Study","Creative"],members=new Map(rooms.map(r=>[r,new Set()]));
const reports=[]; // Demo only: reports are not persistent.
const name=s=>String(s||"").replace(/[<>]/g,"").replace(/\s+/g," ").trim().slice(0,20);
const msg=s=>String(s||"").replace(/[\u0000-\u001f]/g,"").trim().slice(0,500);
const unsafe=s=>[/https?:\/\//i,/\bwww\./i,/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i,/\b(?:\+?\d[\d\s().-]{7,}\d)\b/,/\b(?:whatsapp|snapchat|telegram|instagram|discord)\b/i].some(p=>p.test(s));
function unqueue(id){const u=users.get(id);if(!u)return;const q=queues.get(u.band),i=q.indexOf(id);if(i>=0)q.splice(i,1)}
function end(id){const u=users.get(id);if(!u||!u.partner)return;const p=users.get(u.partner),pid=u.partner;u.partner=null;if(p){p.partner=null;io.to(pid).emit("match-ended","The other person left the chat.")}}
function find(id){const u=users.get(id);if(!u||u.partner)return;const q=queues.get(u.band);for(let i=0;i<q.length;i++){const pid=q[i],p=users.get(pid);if(!p||p.partner||u.blocked.has(pid)||p.blocked.has(id)){q.splice(i--,1);continue}q.splice(i,1);u.partner=pid;p.partner=id;io.to(id).emit("matched",p.nick);io.to(pid).emit("matched",u.nick);return}if(!q.includes(id))q.push(id);io.to(id).emit("system","Searching in your selected age group…")}
io.on("connection",s=>{
 s.on("join",d=>{if(users.has(s.id))return;const nick=name(d?.nickname),band=d?.band;if(nick.length<2||!queues.has(band))return s.emit("error-message","Choose a nickname (2–20 characters) and an age group.");users.set(s.id,{nick,band,partner:null,blocked:new Set(),last:0});s.emit("ready",nick)});
 s.on("find",()=>{if(!users.has(s.id))return;end(s.id);unqueue(s.id);find(s.id)});
 s.on("next",()=>{if(!users.has(s.id))return;end(s.id);unqueue(s.id);find(s.id)});
 s.on("leave",()=>{unqueue(s.id);end(s.id);s.emit("system","You left the 1-on-1 chat.")});
 s.on("private",raw=>{const u=users.get(s.id);if(!u?.partner)return;const t=Date.now();if(t-u.last<700)return s.emit("system","Please slow down.");u.last=t;const m=msg(raw),p=users.get(u.partner);if(!m||!p)return;if(unsafe(m))return s.emit("system","Links and personal contact details are not allowed.");io.to(u.partner).emit("private",u.nick,m);s.emit("private","You",m)});
 s.on("join-room",r=>{if(!users.has(s.id)||!rooms.includes(r))return;for(const [n,set] of members){set.delete(s.id);s.leave("room:"+n)}members.get(r).add(s.id);s.join("room:"+r);s.emit("room-joined",r)});
 s.on("room-message",d=>{const u=users.get(s.id),m=msg(d?.message),r=d?.room;if(!u||!rooms.includes(r)||!members.get(r).has(s.id)||!m)return;if(unsafe(m))return s.emit("system","Links and personal contact details are not allowed.");io.to("room:"+r).emit("room-message",u.nick,m,r)});
 s.on("report",reason=>{const u=users.get(s.id);if(!u?.partner)return;const pid=u.partner;reports.push({by:s.id,about:pid,reason:msg(reason)||"Report",at:Date.now()});u.blocked.add(pid);end(s.id);s.emit("system","Reported and blocked for this session. Demo reports are not saved after restart.")});
 s.on("block",()=>{const u=users.get(s.id);if(!u?.partner)return;u.blocked.add(u.partner);end(s.id);s.emit("system","Person blocked for this session.")});
 s.on("disconnect",()=>{unqueue(s.id);end(s.id);for(const set of members.values())set.delete(s.id);users.delete(s.id)});
});
server.listen(process.env.PORT||3000);