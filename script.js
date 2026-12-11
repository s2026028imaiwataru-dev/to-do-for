
// ToDoの追加・完了・削除・期限管理
const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const deadlineInput = document.getElementById('todo-deadline');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

// 演出画面
const celebration = document.getElementById('celebration');
const celebrationRank = document.getElementById('celebration-rank');
const celebrationTitle = document.getElementById('celebration-title');
const celebrationMessage = document.getElementById('celebration-message');
const celebrationClose = document.getElementById('celebration-close');

let todos = loadTodos();

render();

// ToDoの追加
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  const deadline = deadlineInput.value || null;

  todos.push({
    id: crypto.randomUUID(),
    text,
    deadline,
    completed: false
  });

  input.value = '';
  deadlineInput.value = '';

  saveAndRender();
  input.focus();
});

// 保存済みデータの読み込み
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// 保存して画面を更新
function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}

// ToDo一覧の表示
function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement('li');

    item.className =
      'todo-item' + (todo.completed ? ' completed' : '');

    // 完了チェックボックス
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;

      let reward = null;

      // 完了した瞬間の残り時間を判定
      if (todo.completed && todo.deadline) {
        const deadlineTime = new Date(todo.deadline).getTime();
        const remaining = deadlineTime - Date.now();

        // 期限内に達成した場合のみ演出
        if (remaining > 0) {
          if (remaining < 24 * 60 * 60 * 1000) {
            reward = 'day';
          } else if (remaining < 7 * 24 * 60 * 60 * 1000) {
            reward = 'week';
          } else {
            reward = 'normal';
          }
        }
      }

      saveAndRender();

      if (reward) {
        showCelebration(reward);
      }
    });

    // ToDoの文章
    const text = document.createElement('span');

    text.className = 'todo-text';
    text.textContent = todo.text;

    // 期限の表示
    const deadline = document.createElement('span');

    deadline.className = 'todo-deadline';

    if (todo.deadline) {
      const date = new Date(todo.deadline);

      deadline.textContent =
        '期限：' +
        new Intl.DateTimeFormat('ja-JP', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }).format(date);

      if (!todo.completed && date.getTime() < Date.now()) {
        deadline.classList.add('overdue');
        deadline.textContent += '（期限切れ）';
      }
    } else {
      deadline.textContent = '期限なし';
    }

    // 削除ボタン
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(item => item.id !== todo.id);
      saveAndRender();
    });

    item.append(
      check,
      text,
      deadline,
      deleteButton
    );

    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}

// パチンコ風の達成演出
function showCelebration(rank) {
  celebration.className = 'celebration tier-' + rank;
  celebration.hidden = false;

  celebrationRank.textContent = '';
  celebrationTitle.textContent = 'MISSION COMPLETE!';

  if (rank === 'normal') {
    celebrationRank.textContent = 'NORMAL BONUS';
    celebrationMessage.textContent =
      '期限内に達成！おめでとう！';

  } else if (rank === 'week') {
    celebrationRank.textContent = 'SUPER BONUS!!';
    celebrationMessage.textContent =
      '残り1週間を切って達成！すごい！';

  } else if (rank === 'day') {
    celebrationRank.textContent = 'ULTRA BONUS!!!';
    celebrationMessage.textContent =
      '残り1日未満で達成！超大成功！！';
  }

  // 紙吹雪を作る
  const effects = document.createElement('div');
  effects.className = 'confetti-container';

  const count =
    rank === 'day' ? 100 :
    rank === 'week' ? 60 : 25;

  for (let i = 0; i < count; i++) {
    const confetti = document.createElement('span');

    confetti.className = 'confetti';

    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.animationDelay = Math.random() * 2 + 's';
    confetti.style.animationDuration =
      (2 + Math.random() * 3) + 's';

    effects.append(confetti);
  }

  celebration.append(effects);
}

// 演出を閉じる
function closeCelebration() {
  celebration.hidden = true;
  celebration.className = 'celebration';
  celebration.querySelector('.confetti-container')?.remove();
}

celebrationClose.addEventListener(
  'click',
  closeCelebration
);

// 背景をクリックしても閉じられる
celebration.addEventListener('click', (event) => {
  if (event.target === celebration) {
    closeCelebration();
  }
});
