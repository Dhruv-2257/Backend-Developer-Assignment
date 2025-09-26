const API = 'http://localhost:3000/api/v1';

const messages = msg => document.getElementById('messages').innerText = msg || '';

document.getElementById('registerForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = Object.fromEntries(new FormData(e.target).entries());
  try {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // important when server sets HttpOnly cookie
      body: JSON.stringify(form)
    });
    const j = await res.json();
    if (!res.ok) throw j;
    messages('Registered. Now you can log in.');
  } catch (err){
    messages(JSON.stringify(err));
  }
});

document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = Object.fromEntries(new FormData(e.target).entries());
  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form)
    });
    const j = await res.json();
    if (!res.ok) throw j;
    messages('Logged in');
    document.getElementById('dashboard').style.display = 'block';
    loadTasks();
  } catch (err) {
    messages(JSON.stringify(err));
  }
});

document.getElementById('taskForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = Object.fromEntries(new FormData(e.target).entries());
  try {
    const res = await fetch(`${API}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form)
    });
    const j = await res.json();
    if (!res.ok) throw j;
    messages('Task created');
    loadTasks();
  } catch (err) { messages(JSON.stringify(err)); }
});

async function loadTasks(){
  try {
    const res = await fetch(`${API}/tasks`, { credentials: 'include' });
    const j = await res.json();
    if (!res.ok) throw j;
    const ul = document.getElementById('tasks');
    ul.innerHTML = '';
    j.forEach(t => {
      const li = document.createElement('li');
      li.textContent = `${t.title} — ${t.status}`;
      // quick delete btn
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.onclick = async () => {
        await fetch(`${API}/tasks/${t.id}`, { method: 'DELETE', credentials: 'include' });
        loadTasks();
      };
      li.appendChild(del);
      ul.appendChild(li);
    });
  } catch (err) { messages(JSON.stringify(err)); }
}

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include' });
  document.getElementById('dashboard').style.display = 'none';
  messages('Logged out');
});
