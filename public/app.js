const API = '/api/projects';

const byId = (id) => document.getElementById(id);
const projectsEl = byId('projects');
const form = byId('project-form');
const idInput = byId('project-id');
const nameInput = byId('name');
const descInput = byId('description');
const statusInput = byId('status');
const teamEditor = byId('team-editor');
const addMemberBtn = byId('add-member');
const formTitle = byId('form-title');

function memberRow(name='', role='', avatarUrl='') {
  const tpl = document.getElementById('member-template').content.cloneNode(true);
  const [nameEl, roleEl, avatarEl] = tpl.querySelectorAll('input');
  const removeBtn = tpl.querySelector('.remove');
  nameEl.value = name;
  roleEl.value = role;
  avatarEl.value = avatarUrl;
  removeBtn.onclick = () => tpl.firstElementChild.remove();
  return tpl;
}

addMemberBtn.onclick = () => {
  teamEditor.appendChild(memberRow());
};

function collectTeam() {
  return Array.from(teamEditor.querySelectorAll('.member-row')).map(row => {
    const [n, r, a] = row.querySelectorAll('input');
    return { name: n.value.trim(), role: r.value.trim(), avatarUrl: a.value.trim() };
  }).filter(m => m.name);
}

function renderProjects(items) {
  projectsEl.innerHTML = '';
  const tpl = document.getElementById('card-template');
  items.forEach(p => {
    const node = tpl.content.cloneNode(true);
    node.querySelector('.title').textContent = p.name;
    node.querySelector('.status').textContent = p.status;
    node.querySelector('.desc').textContent = p.description || '';

    const teamEl = node.querySelector('.team');
    if (p.team && p.team.length) {
      p.team.forEach(m => {
        const div = document.createElement('div');
        div.className = 'member';
        div.innerHTML = `<img src="${m.avatarUrl || 'https://via.placeholder.com/40'}" alt=""/><span>${m.name} – ${m.role || ''}</span>`;
        teamEl.appendChild(div);
      });
    }

    node.querySelector('.edit').onclick = () => loadIntoForm(p);
    node.querySelector('.delete').onclick = async () => {
      if (confirm('تأكيد حذف المشروع؟')) {
        await fetch(`${API}/${p.id}`, { method: 'DELETE' });
        await load();
      }
    };

    projectsEl.appendChild(node);
  });
}

async function load() {
  const res = await fetch(API);
  const items = await res.json();
  renderProjects(items);
}

function resetForm() {
  idInput.value = '';
  nameInput.value = '';
  descInput.value = '';
  statusInput.value = 'active';
  teamEditor.innerHTML = '';
  formTitle.textContent = 'إنشاء/تحرير مشروع';
}

function loadIntoForm(p) {
  idInput.value = p.id;
  nameInput.value = p.name;
  descInput.value = p.description || '';
  statusInput.value = p.status || 'active';
  teamEditor.innerHTML = '';
  (p.team || []).forEach(m => teamEditor.appendChild(memberRow(m.name, m.role, m.avatarUrl)));
  formTitle.textContent = 'تحرير مشروع';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    name: nameInput.value.trim(),
    description: descInput.value.trim(),
    status: statusInput.value,
    team: collectTeam()
  };
  const id = idInput.value;
  const method = id ? 'PUT' : 'POST';
  const url = id ? `${API}/${id}` : API;
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (res.ok) {
    resetForm();
    await load();
  } else {
    const data = await res.json().catch(()=>({}));
    alert(data.error || 'حدث خطأ');
  }
});

byId('reset-btn').onclick = resetForm;

load();
