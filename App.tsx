
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { Todo, FilterType } from './types';
import Header from './components/Header';
import TodoInput from './components/TodoInput';
import TodoList from './components/TodoList';
import FilterControls from './components/FilterControls';

const todosCollection = collection(db, 'todos');

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>(FilterType.ALL);

  useEffect(() => {
    const todosQuery = query(todosCollection, orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(todosQuery, snapshot => {
      setTodos(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Todo)));
    }, error => {
      console.error('Error syncing todos from Firestore', error);
    });
    return unsubscribe;
  }, []);

  const addTodo = useCallback((text: string) => {
    if (text.trim() === '') return;
    addDoc(todosCollection, {
      text,
      completed: false,
      createdAt: Date.now(),
    }).catch(error => console.error('Error adding todo', error));
  }, []);

  const toggleTodo = useCallback((id: string) => {
    const target = todos.find(todo => todo.id === id);
    if (!target) return;
    updateDoc(doc(db, 'todos', id), { completed: !target.completed })
      .catch(error => console.error('Error toggling todo', error));
  }, [todos]);

  const deleteTodo = useCallback((id: string) => {
    deleteDoc(doc(db, 'todos', id)).catch(error => console.error('Error deleting todo', error));
  }, []);

  const clearCompleted = useCallback(() => {
    const completed = todos.filter(todo => todo.completed);
    if (completed.length === 0) return;
    const batch = writeBatch(db);
    completed.forEach(todo => batch.delete(doc(db, 'todos', todo.id)));
    batch.commit().catch(error => console.error('Error clearing completed todos', error));
  }, [todos]);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case FilterType.ACTIVE:
        return todos.filter(todo => !todo.completed);
      case FilterType.COMPLETED:
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const activeCount = useMemo(() => todos.filter(todo => !todo.completed).length, [todos]);
  const completedCount = useMemo(() => todos.length - activeCount, [todos, activeCount]);

  return (
    <div className="min-h-screen font-sans text-gray-800 dark:text-gray-200 p-4 sm:p-6 lg:p-8 transition-colors duration-300">
      <div className="max-w-xl mx-auto">
        <Header />
        <main className="bg-white dark:bg-gray-800 rounded-lg shadow-custom overflow-hidden mt-8">
          <TodoInput onAddTodo={addTodo} />
          <TodoList todos={filteredTodos} onToggleTodo={toggleTodo} onDeleteTodo={deleteTodo} />
          {todos.length > 0 && (
             <FilterControls 
                filter={filter}
                setFilter={setFilter}
                activeCount={activeCount}
                completedCount={completedCount}
                onClearCompleted={clearCompleted}
             />
          )}
        </main>
        <footer className="text-center text-gray-500 dark:text-gray-400 mt-8 text-sm">
          <p>Drag and drop to reorder list (not implemented)</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
