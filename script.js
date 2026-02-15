const STORAGE_KEY = 'ipt_demo_v1';
let currentUser = null;
let db = { accounts: [], employees: [], departments: [], requests: [] };

// Phase 4: Persistence [cite: 231-237]
function init() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        db = JSON.parse(saved);
    } else {
        db.accounts.push({ first: 'Admin', last: 'User', email: 'admin@example.com', password: 'Password123!', role: 'Admin', verified: true });
        db.departments = [{ name: 'Engineering', desc: 'Software team' }, { name: 'HR', desc: 'Human Resources' }];
        save();
    }
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }

// Routing [cite: 186-193]
function handleRouting() {
    const hash = window.location.hash || '#/';
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const targetId = hash === '#/' ? 'home-page' : hash.replace('#/', '') + '-page';
    
    if (document.getElementById(targetId)) {
        document.getElementById(targetId).classList.add('active');
        if (targetId === 'profile-page') renderProfile();
        if (targetId === 'accounts-page') renderAccounts();
        if (targetId === 'departments-page') renderDepartments();
        if (targetId === 'employees-page') renderEmployees();
        if (targetId === 'my-requests-page') renderRequests();
    }
}

// Auth State [cite: 220-223]
function setAuthState(isAuth, user = null) {
    currentUser = user;
    const body = document.body;
    if (isAuth && user) {
        body.classList.replace('not-authenticated', 'authenticated');
        document.getElementById('nav-username').innerText = user.first;
        if (user.role === 'Admin') body.classList.add('is-admin');
    } else {
        body.classList.replace('authenticated', 'not-authenticated');
        body.classList.remove('is-admin');
        localStorage.removeItem('auth_token');
    }
}

// Account CRUD Functions [cite: 247-252]
function openAccForm() { document.getElementById('acc-form-container').classList.remove('d-none'); document.getElementById('acc-index').value = ""; document.getElementById('acc-form').reset(); }
function closeAccForm() { document.getElementById('acc-form-container').classList.add('d-none'); }

function renderAccounts() {
    document.getElementById('accounts-list').innerHTML = db.accounts.map((a, i) => `
        <tr>
            <td>${a.first} ${a.last}</td>
            <td>${a.email}</td>
            <td>${a.role}</td>
            <td>${a.verified ? '✅' : '⏳'}</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="editAccount(${i})">Edit</button>
                <button class="btn btn-sm btn-outline-warning" onclick="resetPw(${i})">Reset Password</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteAccount(${i})">Delete</button>
            </td>
        </tr>`).join('');
}

document.getElementById('acc-form').onsubmit = (e) => {
    e.preventDefault();
    const idx = document.getElementById('acc-index').value;
    const data = {
        first: document.getElementById('acc-fn').value,
        last: document.getElementById('acc-ln').value,
        email: document.getElementById('acc-email').value,
        password: document.getElementById('acc-pw').value || (idx ? db.accounts[idx].password : '123456'),
        role: document.getElementById('acc-role').value,
        verified: document.getElementById('acc-verified').checked
    };
    if (idx) db.accounts[idx] = data; else db.accounts.push(data);
    save(); closeAccForm(); renderAccounts();
};

function editAccount(i) {
    const a = db.accounts[i];
    openAccForm();
    document.getElementById('acc-index').value = i;
    document.getElementById('acc-fn').value = a.first;
    document.getElementById('acc-ln').value = a.last;
    document.getElementById('acc-email').value = a.email;
    document.getElementById('acc-role').value = a.role;
    document.getElementById('acc-verified').checked = a.verified;
}

function resetPw(i) { const p = prompt("New Password:"); if(p) { db.accounts[i].password = p; save(); alert("Updated"); } }
function deleteAccount(i) { if(db.accounts[i].email === currentUser.email) return alert("Can't delete self"); if(confirm("Delete?")) { db.accounts.splice(i, 1); save(); renderAccounts(); } }

// Department CRUD Functions [cite: 253-256]
function openDeptForm() { document.getElementById('dept-form-container').classList.remove('d-none'); document.getElementById('dept-index').value = ""; document.getElementById('dept-form').reset(); }
function closeDeptForm() { document.getElementById('dept-form-container').classList.add('d-none'); }

function renderDepartments() {
    document.getElementById('departments-list').innerHTML = db.departments.map((d, i) => `
        <tr>
            <td>${d.name}</td>
            <td>${d.desc}</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="editDept(${i})">Edit</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteDept(${i})">Delete</button>
            </td>
        </tr>`).join('');
}

document.getElementById('dept-form').onsubmit = (e) => {
    e.preventDefault();
    const idx = document.getElementById('dept-index').value;
    const data = { name: document.getElementById('dept-name').value, desc: document.getElementById('dept-desc').value };
    if (idx) db.departments[idx] = data; else db.departments.push(data);
    save(); closeDeptForm(); renderDepartments();
};

function editDept(i) {
    const d = db.departments[i];
    openDeptForm();
    document.getElementById('dept-index').value = i;
    document.getElementById('dept-name').value = d.name;
    document.getElementById('dept-desc').value = d.desc;
}

function deleteDept(i) { if(confirm("Delete Dept?")) { db.departments.splice(i, 1); save(); renderDepartments(); } }

// Standard Auth Logic [cite: 211-218]
document.getElementById('login-form').onsubmit = (e) => {
    e.preventDefault();
    const u = db.accounts.find(x => x.email === document.getElementById('login-email').value && x.password === document.getElementById('login-pw').value && x.verified);
    if(u) { setAuthState(true, u); window.location.hash = '#/profile'; } else alert("Error");
};

document.getElementById('logout-btn').onclick = () => { setAuthState(false); window.location.hash = '#/'; };

// Helper: Request items [cite: 272]
function addItemRow() {
    const div = document.createElement('div');
    div.className = "input-group mb-2 item-row";
    div.innerHTML = `<input type="text" class="form-control" placeholder="Item" required><input type="number" class="form-control" style="width:70px" value="1"><button type="button" class="btn btn-outline-danger" onclick="this.parentElement.remove()">x</button>`;
    document.getElementById('dynamic-items').appendChild(div);
}

// Global Init
window.onhashchange = handleRouting;
window.onload = () => { init(); handleRouting(); };