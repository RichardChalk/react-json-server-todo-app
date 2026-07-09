import { useEffect, useRef, useState } from "react";

const API_URL = "http://127.0.0.1:3000/todos";

function App() {
  const todoInput = useRef(null);
  const [todos, setTodos] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // Läs in sparade to dos från JSON Server.
  useEffect(function () {
    loadTodos();
  }, []);

  async function loadTodos() {
    const response = await fetch(API_URL);
    const savedTodos = await response.json();
    setTodos(savedTodos);
  }

  // Skapa en ny to do och spara den i JSON Server.
  async function addTodo(text) {
    const newTodo = {
      // Date.now() ger oss ett enkelt unikt id baserat på aktuell tid.
      id: Date.now(),
      text: text,
      completed: false,
    };

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newTodo),
    });
    const savedTodo = await response.json();

    setTodos([...todos, savedTodo]);
  }

  // Ändra en to do från inte klar till klar, eller från klar till inte klar.
  async function toggleTodo(id) {
    const todoToUpdate = todos.find(function (todo) {
      return todo.id === id;
    });

    const response = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        completed: !todoToUpdate.completed,
      }),
    });
    const updatedTodo = await response.json();

    setTodos(
      todos.map(function (todo) {
        if (todo.id === id) {
          return updatedTodo;
        }

        return todo;
      }),
    );
  }

  // Ta bort en to do från JSON Server.
  async function deleteTodo(id) {
    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    setTodos(
      todos.filter(function (todo) {
        return todo.id !== id;
      }),
    );
  }

  // Uppdatera texten för en to do som redan finns.
  async function updateTodo(id, newText) {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: newText,
      }),
    });
    const updatedTodo = await response.json();

    setTodos(
      todos.map(function (todo) {
        if (todo.id === id) {
          return updatedTodo;
        }

        return todo;
      }),
    );
    setEditingId(null);
    setEditText("");
  }

  // Byt ut den vanliga to do-raden mot ett inputfält och save/cancel-knappar.
  function showEditInput(todo) {
    setEditingId(todo.id);
    setEditText(todo.text);
  }

  // Lyssna efter att formuläret skickas när användaren klickar Add eller trycker Enter.
  async function handleSubmit(event) {
    // Hindra formuläret från att ladda om sidan.
    event.preventDefault();

    const text = todoInput.current.value.trim();

    // Lägg bara till en to do om inputfältet inte är tomt.
    if (text !== "") {
      await addTodo(text);
      todoInput.current.value = "";
      todoInput.current.focus();
    }
  }

  async function handleSave(id) {
    // trim() tar bort extra mellanslag från början och slutet.
    const newText = editText.trim();

    // Spara bara om användaren har skrivit något.
    if (newText !== "") {
      await updateTodo(id, newText);
    }
  }

  // Visa alla to dos på sidan.
  // React ritar om listan efter varje skapa, uppdatera eller ta bort-ändring.
  return (
    <main className="app">
      <h1>To Do List</h1>

      <form id="todo-form" className="todo-form" onSubmit={handleSubmit}>
        <input
          id="todo-input"
          ref={todoInput}
          type="text"
          placeholder="Add a new task"
          autoComplete="off"
          required
        />
        <button type="submit">Add</button>
      </form>

      <ul id="todo-list" className="todo-list">
        {todos.map(function (todo) {
          if (editingId === todo.id) {
            return (
              <li className="todo-item" key={todo.id}>
                <input
                  className="edit-input"
                  type="text"
                  value={editText}
                  onChange={function (event) {
                    setEditText(event.target.value);
                  }}
                  autoFocus
                />

                <button
                  className="small-button"
                  type="button"
                  onClick={function () {
                    handleSave(todo.id);
                  }}
                >
                  Save
                </button>

                <button
                  className="small-button delete-button"
                  type="button"
                  onClick={function () {
                    setEditingId(null);
                    setEditText("");
                  }}
                >
                  Cancel
                </button>
              </li>
            );
          }

          return (
            <li className="todo-item" key={todo.id}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={function () {
                  toggleTodo(todo.id);
                }}
              />

              <span
                className={todo.completed ? "todo-text completed" : "todo-text"}
              >
                {todo.text}
              </span>

              <button
                className="small-button"
                type="button"
                onClick={function () {
                  showEditInput(todo);
                }}
              >
                Edit
              </button>

              <button
                className="small-button delete-button"
                type="button"
                onClick={function () {
                  deleteTodo(todo.id);
                }}
              >
                Delete
              </button>
            </li>
          );
        })}
      </ul>

      <p
        id="empty-message"
        className={todos.length === 0 ? "empty-message show" : "empty-message"}
      >
        No tasks yet. Add one above.
      </p>
    </main>
  );
}

export default App;
