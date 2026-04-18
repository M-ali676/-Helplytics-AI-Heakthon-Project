// import './style.css'
// import javascriptLogo from './assets/javascript.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
// import { setupCounter } from './counter.js'

// document.querySelector('#app').innerHTML = `
// <section id="center">
//   <div class="hero">
//     <img src="${heroImg}" class="base" width="170" height="179">
//     <img src="${javascriptLogo}" class="framework" alt="JavaScript logo"/>
//     <img src=${viteLogo} class="vite" alt="Vite logo" />
//   </div>
//   <div>
//     <h1>Get started</h1>
//     <p>Edit <code>src/main.js</code> and save to test <code>HMR</code></p>
//   </div>
//   <button id="counter" type="button" class="counter"></button>
// </section>

// <div class="ticks"></div>

// <section id="next-steps">
//   <div id="docs">
//     <svg class="icon" role="presentation" aria-hidden="true"><use href="/icons.svg#documentation-icon"></use></svg>
//     <h2>Documentation</h2>
//     <p>Your questions, answered</p>
//     <ul>
//       <li>
//         <a href="https://vite.dev/" target="_blank">
//           <img class="logo" src=${viteLogo} alt="" />
//           Explore Vite
//         </a>
//       </li>
//       <li>
//         <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank">
//           <img class="button-icon" src="${javascriptLogo}" alt="">
//           Learn more
//         </a>
//       </li>
//     </ul>
//   </div>
//   <div id="social">
//     <svg class="icon" role="presentation" aria-hidden="true"><use href="/icons.svg#social-icon"></use></svg>
//     <h2>Connect with us</h2>
//     <p>Join the Vite community</p>
//     <ul>
//       <li><a href="https://github.com/vitejs/vite" target="_blank"><svg class="button-icon" role="presentation" aria-hidden="true"><use href="/icons.svg#github-icon"></use></svg>GitHub</a></li>
//       <li><a href="https://chat.vite.dev/" target="_blank"><svg class="button-icon" role="presentation" aria-hidden="true"><use href="/icons.svg#discord-icon"></use></svg>Discord</a></li>
//       <li><a href="https://x.com/vite_js" target="_blank"><svg class="button-icon" role="presentation" aria-hidden="true"><use href="/icons.svg#x-icon"></use></svg>X.com</a></li>
//       <li><a href="https://bsky.app/profile/vite.dev" target="_blank"><svg class="button-icon" role="presentation" aria-hidden="true"><use href="/icons.svg#bluesky-icon"></use></svg>Bluesky</a></li>
//     </ul>
//   </div>
// </section>

// <div class="ticks"></div>
// <section id="spacer"></section>
// `

// setupCounter(document.querySelector('#counter'))

// ---------- MOCK DATA & STATE ----------
let currentUser = null;
let users = [
    { id: "u1", name: "Alex Morgan", email: "alex@example.com", password: "123", role: "need_help", skills: ["Graphic Design", "Writing"], interests: ["Tech", "Art"], location: "New York", trustScore: 92, badges: ["Rising Helper"], contributions: 12, bio: "Designer helping with visuals" },
    { id: "u2", name: "Jamie Lin", email: "jamie@example.com", password: "123", role: "can_help", skills: ["Web Dev", "React"], interests: ["Coding", "Open Source"], location: "San Francisco", trustScore: 88, badges: ["Code Ninja"], contributions: 8, bio: "Full-stack dev" },
    { id: "u3", name: "Taylor Reed", email: "taylor@example.com", password: "123", role: "both", skills: ["Marketing", "Public Speaking"], interests: ["Community", "Events"], location: "Austin", trustScore: 95, badges: ["Super Helper"], contributions: 24, bio: "Marketing pro & mentor" }
];
let helpRequests = [
    { id: "r1", userId: "u1", title: "Need help with portfolio website", description: "Looking for a React developer to review my portfolio and give feedback.", category: "Tech", urgency: "Medium", tags: ["react", "portfolio"], status: "open", createdAt: new Date(Date.now() - 86400000).toISOString(), helperIds: [] },
    { id: "r2", userId: "u2", title: "Design a logo for non-profit", description: "Seeking graphic designer to create a simple logo. Quick turnaround.", category: "Design", urgency: "High", tags: ["logo", "design"], status: "open", createdAt: new Date(Date.now() - 172800000).toISOString(), helperIds: [] },
    { id: "r3", userId: "u3", title: "Content writing mentor", description: "Need help improving my blog writing style. 1 hour session.", category: "Writing", urgency: "Low", tags: ["writing", "mentor"], status: "open", createdAt: new Date(Date.now() - 3600000).toISOString(), helperIds: [] }
];
let messages = [];
let notifications = [];

function addNotification(userId, content, type = "info") {
    const notif = { id: Date.now() + Math.random(), userId, content, type, read: false, createdAt: new Date().toISOString() };
    notifications.push(notif);
    if (currentUser && currentUser.id === userId) renderApp();
}

function getTrustScore(userId) {
    const u = users.find(u => u.id === userId);
    return u ? u.trustScore : 70;
}

function updateTrustScore(userId, delta) {
    const u = users.find(u => u.id === userId);
    if (u) {
        u.trustScore = Math.min(100, Math.max(0, u.trustScore + delta));
        if (delta > 0 && u.trustScore % 10 === 0 && !u.badges.includes("Trusted Helper")) {
            u.badges.push("Trusted Helper");
            addNotification(u.id, "🎉 You earned a new badge: Trusted Helper!", "badge");
        }
    }
}

function aiSuggestSkills(user) {
    if (!user) return [];
    let suggestions = [];
    if (user.interests?.includes("Tech")) suggestions.push("JavaScript", "HTML/CSS");
    if (user.interests?.includes("Art")) suggestions.push("Graphic Design", "Illustration");
    if (user.interests?.includes("Coding")) suggestions.push("React", "Node.js");
    if (user.interests?.includes("Marketing")) suggestions.push("Content Strategy", "Analytics");
    if (suggestions.length === 0) suggestions = ["Communication", "Problem Solving", "Project Management"];
    return [...new Set(suggestions)].slice(0, 3);
}

function aiSuggestNeeds(user) {
    if (!user) return [];
    if (user.skills?.includes("Graphic Design")) return ["Portfolio critique", "Creative direction"];
    if (user.skills?.includes("Web Dev")) return ["Code review", "Deployment help"];
    return ["Technical feedback", "Mentorship", "Design review"].slice(0, 2);
}

function aiProcessRequest(title, desc) {
    const lower = (title + " " + desc).toLowerCase();
    let category = "General";
    if (lower.includes("design") || lower.includes("logo") || lower.includes("ui")) category = "Design";
    else if (lower.includes("code") || lower.includes("react") || lower.includes("web")) category = "Tech";
    else if (lower.includes("write") || lower.includes("blog") || lower.includes("content")) category = "Writing";
    else if (lower.includes("market") || lower.includes("social")) category = "Marketing";
    const words = lower.split(/\s+/);
    const tagCandidates = words.filter(w => w.length > 3 && !["help","need","please","thanks"].includes(w)).slice(0, 3);
    return { category, suggestedTags: tagCandidates };
}

let currentPage = "landing";
let selectedRequestId = null;
let selectedChatRequestId = null;

function navigate(page, reqId = null) {
    currentPage = page;
    if (reqId) {
        if (page === "requestDetail") selectedRequestId = reqId;
        if (page === "messaging") selectedChatRequestId = reqId;
    }
    renderApp();
}

function getUserStats(userId) {
    const userReqs = helpRequests.filter(r => r.userId === userId);
    const helpedReqs = helpRequests.filter(r => r.helperIds.includes(userId));
    return { created: userReqs.length, helped: helpedReqs.length };
}

function markRequestSolved(reqId, solverUserId) {
    const req = helpRequests.find(r => r.id === reqId);
    if (req && req.status === "open") {
        req.status = "solved";
        if (solverUserId) {
            updateTrustScore(solverUserId, 5);
            addNotification(solverUserId, `Request "${req.title}" solved! +5 trust points.`, "success");
        }
        const owner = users.find(u => u.id === req.userId);
        if (owner) {
            addNotification(owner.id, `Your request "${req.title}" was marked solved. Thanks!`, "info");
        }
        renderApp();
    }
}

function offerHelp(reqId, helperUser) {
    const req = helpRequests.find(r => r.id === reqId);
    if (req && !req.helperIds.includes(helperUser.id) && req.status === "open") {
        req.helperIds.push(helperUser.id);
        addNotification(req.userId, `${helperUser.name} offered to help with "${req.title}".`, "help");
        addNotification(helperUser.id, `You offered help on "${req.title}".`, "info");
        renderApp();
    }
}

function sendMessage(reqId, fromUser, toUserId, text) {
    if (!text.trim()) return;
    const msg = { id: Date.now(), fromUserId: fromUser.id, toUserId, requestId: reqId, text, timestamp: new Date().toISOString() };
    messages.push(msg);
    addNotification(toUserId, `New message from ${fromUser.name} regarding request #${reqId}`, "message");
    renderApp();
}

window.handleLogin = () => {
    const email = document.getElementById("loginEmail").value;
    const pwd = document.getElementById("loginPass").value;
    const user = users.find(u => u.email === email && u.password === pwd);
    if (user) {
        currentUser = { ...user };
        addNotification(currentUser.id, `Welcome back, ${currentUser.name}!`, "success");
        navigate("dashboard");
    } else alert("Invalid credentials. Try alex@example.com / 123");
};

window.handleSignup = () => {
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const pwd = document.getElementById("signupPass").value;
    const role = document.getElementById("signupRole").value;
    if (!name || !email || !pwd) return alert("Fill all fields");
    const newId = "u" + (users.length+1);
    const newUser = { id: newId, name, email, password: pwd, role, skills: [], interests: [], location: "Remote", trustScore: 70, badges: ["New Helper"], contributions: 0, bio: "Active member" };
    users.push(newUser);
    currentUser = newUser;
    navigate("onboarding");
};

window.completeOnboarding = () => {
    const skills = document.getElementById("onboardSkills").value.split(",").map(s=>s.trim());
    const interests = document.getElementById("onboardInterests").value.split(",").map(s=>s.trim());
    const location = document.getElementById("onboardLocation").value;
    currentUser.skills = skills;
    currentUser.interests = interests;
    currentUser.location = location || "Global";
    const idx = users.findIndex(u=>u.id===currentUser.id);
    if(idx!==-1) users[idx] = currentUser;
    navigate("dashboard");
};

window.submitRequest = () => {
    const title = document.getElementById("reqTitle").value;
    const desc = document.getElementById("reqDesc").value;
    const urgency = document.getElementById("reqUrgency").value;
    const { category, suggestedTags } = aiProcessRequest(title, desc);
    const tagsInput = document.getElementById("reqTags").value.split(",").map(t=>t.trim());
    const finalTags = [...new Set([...tagsInput, ...suggestedTags])].slice(0,4);
    const newReq = { id: "r"+Date.now(), userId: currentUser.id, title, description: desc, category, urgency, tags: finalTags, status: "open", createdAt: new Date().toISOString(), helperIds: [] };
    helpRequests.unshift(newReq);
    addNotification(currentUser.id, `Request "${title}" created successfully!`, "success");
    navigate("explore");
};

window.sendMessageToChat = () => {
    const input = document.getElementById("msgInput");
    if(input.value && selectedChatRequestId) {
        const req = helpRequests.find(r=>r.id===selectedChatRequestId);
        const toId = req.userId === currentUser.id ? (req.helperIds[0] || req.userId) : req.userId;
        sendMessage(selectedChatRequestId, currentUser, toId, input.value);
        input.value = "";
        renderApp();
    }
};

function renderLanding() {
    return `
    <div class="min-h-screen gradient-bg text-white">
        <div class="container mx-auto px-6 py-16 md:py-24">
            <div class="flex flex-col md:flex-row justify-between items-center gap-12">
                <div class="flex-1">
                    <h1 class="text-5xl md:text-6xl font-bold leading-tight">Help others.<br>Grow together.</h1>
                    <p class="text-xl text-gray-300 mt-6 max-w-lg">Join a community where you give and receive help. Boost your trust score, earn badges, and make an impact.</p>
                    <div class="mt-8 flex flex-wrap gap-4">
                        <button onclick="navigate('auth')" class="bg-white text-gray-900 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition">Get Started →</button>
                        <button onclick="navigate('explore')" class="border border-white px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition">Explore requests</button>
                    </div>
                    <div class="mt-10 flex gap-6 text-sm text-gray-300">
                        <div><span class="font-bold text-white">2.4k+</span> Members</div>
                        <div><span class="font-bold text-white">580+</span> Requests solved</div>
                        <div><span class="font-bold text-white">98%</span> Satisfaction</div>
                    </div>
                </div>
                <div class="flex-1 bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/20">
                    <i class="fas fa-handshake text-4xl text-yellow-400 mb-4"></i>
                    <h3 class="text-2xl font-bold">Platform Overview</h3>
                    <ul class="mt-4 space-y-2 text-gray-200">
                        <li><i class="fas fa-check-circle text-green-400 mr-2"></i> AI-powered suggestions & categorization</li>
                        <li><i class="fas fa-chart-line text-blue-400 mr-2"></i> Trust score & leaderboard recognition</li>
                        <li><i class="fas fa-comments mr-2 text-purple-400"></i> Direct messaging & request tracking</li>
                        <li><i class="fas fa-shield-alt mr-2 text-amber-400"></i> Admin tools & moderation</li>
                    </ul>
                </div>
            </div>
        </div>
    </div>`;
}

function renderAuth() {
    return `
    <div class="min-h-screen bg-gray-100 flex items-center justify-center p-6">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
            <h2 class="text-3xl font-bold text-gray-800 text-center">Welcome back</h2>
            <p class="text-gray-500 text-center mb-6">Login or create an account</p>
            <div id="authTabs" class="flex gap-2 mb-6 border-b">
                <button class="tab-btn py-2 px-4 font-medium text-blue-600 border-b-2 border-blue-600" data-tab="login">Login</button>
                <button class="tab-btn py-2 px-4 font-medium text-gray-500" data-tab="signup">Signup</button>
            </div>
            <div id="loginForm">
                <input type="email" id="loginEmail" placeholder="Email" class="w-full p-3 border rounded-lg mb-3">
                <input type="password" id="loginPass" placeholder="Password" class="w-full p-3 border rounded-lg mb-4">
                <button onclick="handleLogin()" class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700">Login</button>
            </div>
            <div id="signupForm" class="hidden">
                <input type="text" id="signupName" placeholder="Full Name" class="w-full p-3 border rounded-lg mb-2">
                <input type="email" id="signupEmail" placeholder="Email" class="w-full p-3 border rounded-lg mb-2">
                <input type="password" id="signupPass" placeholder="Password" class="w-full p-3 border rounded-lg mb-2">
                <select id="signupRole" class="w-full p-3 border rounded-lg mb-4">
                    <option value="need_help">Need Help</option>
                    <option value="can_help">Can Help</option>
                    <option value="both">Both</option>
                </select>
                <button onclick="handleSignup()" class="w-full bg-green-600 text-white py-3 rounded-lg font-semibold">Create Account</button>
            </div>
        </div>
    </div>`;
}

function renderOnboarding() {
    if (!currentUser) navigate("auth");
    return `
    <div class="min-h-screen bg-gray-100 py-12 px-4">
        <div class="max-w-2xl mx-auto bg-white rounded-2xl shadow-md p-8">
            <h2 class="text-2xl font-bold">Complete your profile, ${currentUser.name}</h2>
            <div class="mt-4">
                <label>Skills (comma separated)</label>
                <input id="onboardSkills" class="w-full border p-2 rounded" placeholder="e.g., React, Design, Writing">
                <label class="mt-3">Interests</label>
                <input id="onboardInterests" class="w-full border p-2 rounded" placeholder="Tech, Art, Community">
                <label class="mt-3">Location</label>
                <input id="onboardLocation" class="w-full border p-2 rounded" placeholder="City">
                <div class="mt-6 bg-blue-50 p-4 rounded-lg">
                    <p class="font-semibold">🤖 AI Suggestion: Skills you can help with</p>
                    <div class="flex gap-2 mt-2">${aiSuggestSkills(currentUser).map(s => `<span class="bg-blue-200 px-2 py-1 rounded-full text-sm">${s}</span>`).join('')}</div>
                    <p class="font-semibold mt-3">🤖 Areas where you may need help</p>
                    <div class="flex gap-2 mt-2">${aiSuggestNeeds(currentUser).map(n => `<span class="bg-purple-200 px-2 py-1 rounded-full text-sm">${n}</span>`).join('')}</div>
                </div>
                <button onclick="completeOnboarding()" class="mt-6 w-full bg-indigo-600 text-white py-2 rounded-lg">Continue to Dashboard</button>
            </div>
        </div>
    </div>`;
}

function renderDashboard() {
    if(!currentUser) navigate("auth");
    const stats = getUserStats(currentUser.id);
    const recentReqs = helpRequests.filter(r => r.userId === currentUser.id || r.helperIds.includes(currentUser.id)).slice(0,3);
    const aiInsight = `Based on your skills in ${currentUser.skills?.join(", ") || "various areas"}, you can help with ${helpRequests.filter(r=>r.status==="open").length} open requests.`;
    return `
    <div class="bg-gray-100 min-h-screen p-6">
        <div class="max-w-7xl mx-auto">
            <div class="flex justify-between items-center"><h1 class="text-3xl font-bold">Dashboard</h1><button onclick="navigate('explore')" class="bg-blue-600 text-white px-4 py-2 rounded-lg">+ Explore</button></div>
            <div class="grid md:grid-cols-3 gap-6 mt-6">
                <div class="bg-white p-6 rounded-xl shadow"><i class="fas fa-tasks text-2xl text-blue-500"></i><p class="text-2xl font-bold mt-2">${stats.created}</p><p>Requests Created</p></div>
                <div class="bg-white p-6 rounded-xl shadow"><i class="fas fa-hand-holding-heart text-2xl text-green-500"></i><p class="text-2xl font-bold mt-2">${stats.helped}</p><p>Helped Others</p></div>
                <div class="bg-white p-6 rounded-xl shadow"><i class="fas fa-star text-2xl text-yellow-500"></i><p class="text-2xl font-bold mt-2">${currentUser.trustScore}</p><p>Trust Score</p></div>
            </div>
            <div class="grid lg:grid-cols-2 gap-6 mt-8">
                <div class="bg-white rounded-xl shadow p-6"><h2 class="font-bold text-xl">📋 Recent Activity</h2>${recentReqs.length ? recentReqs.map(r => `<div class="border-b py-2"><p class="font-semibold">${r.title}</p><span class="text-sm text-gray-500">${r.status}</span></div>`).join('') : '<p class="text-gray-400">No recent requests.</p>'}</div>
                <div class="bg-white rounded-xl shadow p-6"><h2 class="font-bold text-xl">✨ AI Insight</h2><p class="text-gray-700 mt-2">${aiInsight}</p><button onclick="navigate('aiCenter')" class="mt-4 text-blue-600 text-sm">View AI Center →</button></div>
            </div>
        </div>
    </div>`;
}

function renderExplore() {
    let filtered = [...helpRequests].filter(r=>r.status==="open");
    return `
    <div class="bg-gray-100 min-h-screen p-6">
        <div class="max-w-5xl mx-auto"><div class="flex justify-between"><h1 class="text-2xl font-bold">Help Requests</h1><button onclick="navigate('createRequest')" class="bg-indigo-600 text-white px-4 py-2 rounded-lg">+ Create Request</button></div>
        <div id="requestsList" class="mt-6 space-y-4">${filtered.map(req => `<div class="bg-white p-5 rounded-xl shadow-sm card-hover"><h3 class="text-xl font-semibold">${req.title}</h3><div class="flex gap-2 mt-1"><span class="bg-gray-200 text-xs px-2 py-1 rounded">${req.category}</span><span class="text-xs ${req.urgency==='High'?'text-red-600':'text-yellow-600'}">${req.urgency}</span></div><p class="text-gray-600 mt-2">${req.description.substring(0,100)}...</p><button onclick="navigate('requestDetail','${req.id}')" class="mt-3 text-blue-600">View Details →</button></div>`).join('')}</div></div>
    </div>`;
}

function renderCreateRequest() {
    return `<div class="bg-gray-100 min-h-screen p-6"><div class="max-w-2xl mx-auto bg-white rounded-2xl p-8"><h2 class="text-2xl font-bold">Create Help Request</h2><div class="mt-4"><input id="reqTitle" placeholder="Title" class="w-full border p-2 rounded"><textarea id="reqDesc" placeholder="Description" rows="3" class="w-full border p-2 rounded mt-2"></textarea><input id="reqTags" placeholder="Tags (comma)" class="w-full border p-2 rounded mt-2"><select id="reqUrgency"><option>Low</option><option>Medium</option><option>High</option></select><div id="aiPreview" class="bg-gray-50 p-3 rounded mt-3 text-sm"><i class="fas fa-robot"></i> AI will auto-categorize & suggest tags</div><button onclick="submitRequest()" class="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg w-full">Publish Request</button></div></div></div>`;
}

function renderRequestDetail() {
    const req = helpRequests.find(r=>r.id===selectedRequestId);
    if(!req) return "<div>Not found</div>";
    const helpersList = req.helperIds.map(uid=>users.find(u=>u.id===uid)).filter(Boolean);
    const isOwner = currentUser?.id === req.userId;
    const canOffer = !isOwner && !req.helperIds.includes(currentUser?.id) && req.status==="open";
    const aiSummary = `AI: This request is about ${req.category}. Suggested tags: ${req.tags.join(", ")}. Priority: ${req.urgency}.`;
    return `<div class="bg-gray-100 min-h-screen p-6"><div class="max-w-3xl mx-auto bg-white rounded-2xl p-8"><h1 class="text-3xl font-bold">${req.title}</h1><div class="flex gap-2 mt-2">${req.tags.map(t=>`<span class="bg-gray-200 px-2 py-1 text-xs rounded">#${t}</span>`).join('')}</div><p class="mt-4 text-gray-700">${req.description}</p><div class="bg-blue-50 p-3 rounded mt-4"><i class="fas fa-microchip"></i> ${aiSummary}</div><div class="mt-6"><h3 class="font-bold">Helpers (${helpersList.length})</h3>${helpersList.map(h=>`<div class="flex justify-between border-b py-2"><span>${h.name} (⭐${h.trustScore})</span></div>`).join('')}</div><div class="mt-6 flex gap-3">${canOffer ? `<button onclick="offerHelp('${req.id}', currentUser); navigate('explore');" class="bg-green-600 text-white px-5 py-2 rounded-lg">🤝 I can help</button>` : ''}${isOwner && req.status==="open" ? `<button onclick="markRequestSolved('${req.id}', currentUser.id)" class="bg-yellow-600 text-white px-5 py-2 rounded-lg">✔ Mark as Solved</button>` : ''}<button onclick="navigate('messaging','${req.id}')" class="bg-indigo-600 text-white px-5 py-2 rounded-lg">💬 Message</button></div></div></div>`;
}

function renderMessaging() {
    if(!selectedChatRequestId) return "<div>Select request</div>";
    const req = helpRequests.find(r=>r.id===selectedChatRequestId);
    if(!req) return "<div>No request</div>";
    const otherUserId = req.userId === currentUser.id ? (req.helperIds[0] || null) : req.userId;
    const conv = messages.filter(m=>m.requestId===selectedChatRequestId && ((m.fromUserId===currentUser.id && m.toUserId===otherUserId) || (m.fromUserId===otherUserId && m.toUserId===currentUser.id)));
    return `<div class="bg-gray-100 min-h-screen p-6"><div class="max-w-2xl mx-auto bg-white rounded-2xl p-6"><h2 class="text-2xl font-bold">Chat about: ${req.title}</h2><div class="h-80 overflow-y-auto border rounded p-4 mt-4 bg-gray-50" id="chatBox">${conv.map(m=>`<div class="mb-2 ${m.fromUserId===currentUser.id?'text-right':'text-left'}"><span class="inline-block p-2 rounded-lg ${m.fromUserId===currentUser.id?'bg-blue-500 text-white':'bg-gray-200'}">${m.text}</span><div class="text-xs text-gray-400">${new Date(m.timestamp).toLocaleTimeString()}</div></div>`).join('')}</div><div class="flex mt-4 gap-2"><input id="msgInput" class="flex-1 border p-2 rounded" placeholder="Type..."><button onclick="sendMessageToChat()" class="bg-blue-600 text-white px-4 rounded">Send</button></div></div></div>`;
}

function renderLeaderboard() {
    const sorted = [...users].sort((a,b)=>b.trustScore - a.trustScore);
    return `<div class="bg-gray-100 min-h-screen p-6"><div class="max-w-4xl mx-auto bg-white rounded-2xl p-8"><h1 class="text-3xl font-bold">🏆 Leaderboard - Top Helpers</h1><div class="mt-6">${sorted.map((u,idx)=>`<div class="flex justify-between items-center border-b py-3"><div class="flex items-center gap-3"><span class="font-bold text-xl">${idx+1}</span><span>${u.name}</span>${u.badges.map(b=>`<span class="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded-full">${b}</span>`).join('')}</div><div class="flex items-center gap-4"><span class="font-semibold">Trust: ${u.trustScore}</span><span>⭐ ${u.contributions} helps</span></div></div>`).join('')}</div></div></div>`;
}

function renderAICenter() {
    return `<div class="bg-gray-100 min-h-screen p-6"><div class="max-w-3xl mx-auto bg-white rounded-2xl p-8"><h1 class="text-3xl font-bold">🤖 AI Center</h1><div class="mt-6"><p><strong>Trends:</strong> Most requests in Tech category this week.</p><p class="mt-2"><strong>Suggestions for you:</strong> ${aiSuggestSkills(currentUser).join(", ")}</p><p><strong>Insight:</strong> Respond to high-urgency requests to boost trust score faster.</p></div></div></div>`;
}

function renderNotifications() {
    const myNotifs = notifications.filter(n=>n.userId === currentUser?.id).reverse();
    return `<div class="bg-gray-100 min-h-screen p-6"><div class="max-w-2xl mx-auto bg-white rounded-2xl p-6"><h2 class="text-2xl font-bold">🔔 Notifications</h2>${myNotifs.length ? myNotifs.map(n=>`<div class="border-b py-3"><p>${n.content}</p><span class="text-xs text-gray-400">${new Date(n.createdAt).toLocaleString()}</span></div>`).join('') : "<p>No notifications yet</p>"}</div></div>`;
}

function renderProfile() {
    if(!currentUser) return "";
    return `<div class="bg-gray-100 min-h-screen p-6"><div class="max-w-3xl mx-auto bg-white rounded-2xl p-8"><div class="flex justify-between"><h1 class="text-3xl font-bold">${currentUser.name}</h1><span class="bg-green-100 px-3 py-1 rounded-full">Trust: ${currentUser.trustScore}</span></div><div class="mt-4"><p><i class="fas fa-map-marker-alt"></i> ${currentUser.location}</p><p><strong>Skills:</strong> ${currentUser.skills?.join(", ") || "none"}</p><p><strong>Badges:</strong> ${currentUser.badges?.join(", ")}</p><p><strong>Contributions:</strong> ${getUserStats(currentUser.id).helped} helped, ${getUserStats(currentUser.id).created} created</p></div></div></div>`;
}

function renderApp() {
    let content = "";
    if (!currentUser && !["landing","auth"].includes(currentPage)) navigate("landing");
    if (currentPage === "landing") content = renderLanding();
    else if (currentPage === "auth") content = renderAuth();
    else if (currentPage === "onboarding") content = renderOnboarding();
    else if (currentPage === "dashboard") content = renderDashboard();
    else if (currentPage === "explore") content = renderExplore();
    else if (currentPage === "createRequest") content = renderCreateRequest();
    else if (currentPage === "requestDetail") content = renderRequestDetail();
    else if (currentPage === "messaging") content = renderMessaging();
    else if (currentPage === "leaderboard") content = renderLeaderboard();
    else if (currentPage === "aiCenter") content = renderAICenter();
    else if (currentPage === "notifications") content = renderNotifications();
    else if (currentPage === "profile") content = renderProfile();
    else content = "<div class='p-10'>404</div>";
    
    const navBar = currentUser && !["landing","auth","onboarding"].includes(currentPage) ? `<div class="bg-white shadow sticky top-0 z-20 px-6 py-3 flex flex-wrap gap-4 justify-between items-center"><div class="flex gap-4"><span class="font-bold text-xl">HelpHub</span><button onclick="navigate('dashboard')">Dashboard</button><button onclick="navigate('explore')">Explore</button><button onclick="navigate('leaderboard')">Leaderboard</button><button onclick="navigate('aiCenter')">AI Center</button><button onclick="navigate('notifications')"><i class="fas fa-bell"></i></button><button onclick="navigate('profile')">Profile</button></div><button onclick="currentUser=null; navigate('landing')" class="text-red-500">Logout</button></div>` : "";
    document.getElementById("root").innerHTML = navBar + content;
    
    if(currentPage === "auth"){
        setTimeout(() => {
            document.querySelectorAll(".tab-btn").forEach(btn=>{ 
                btn.onclick = (e)=>{ 
                    document.getElementById("loginForm").classList.toggle("hidden", e.target.dataset.tab === "signup"); 
                    document.getElementById("signupForm").classList.toggle("hidden", e.target.dataset.tab !== "signup"); 
                }; 
            });
        }, 100);
    }
}

renderApp();