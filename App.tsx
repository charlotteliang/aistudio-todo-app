
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged, signInAnonymously, User } from 'firebase/auth';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { Todo, FilterType } from './types';
import Header from './components/Header';
import TodoInput from './components/TodoInput';
import TodoList from './components/TodoList';
import FilterControls from './components/FilterControls';

const todosCollection = collection(db, 'todos');

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>(FilterType.ALL);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        signInAnonymously(auth).catch((err) => {
          console.error('Error signing in anonymously', err);
          setError('Could not connect to Firebase. Check your .env.local config.');
          setLoading(false);
        });
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      todosCollection,
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Todo, 'id'>),
        }));
        setTodos(items);
        setLoading(false);
      },
      (err) => {
        console.error('Error syncing todos from Firestore', err);
        setError('Could not sync todos. Check your Firestore security rules.');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const addTodo = useCallback(
    async (text: string) => {
      if (text.trim() === '' || !user) return;
      try {
        await addDoc(todosCollection, {
          text,
          completed: false,
          createdAt: Date.now(),
          userId: user.uid,
        });
      } catch (err) {
        console.error('Error adding todo', err);
        setError('Failed to add todo.');
      }
    },
    [user]
  );

  const toggleTodo = useCallback(async (id: string) => {
    const target = todos.find((todo) => todo.id === id);
    if (!target) return;
    try {
      await updateDoc(doc(db, 'todos', id), { completed: !target.completed });
    } catch (err) {
      console.error('Error toggling todo', err);
      setError('Failed to update todo.');
    }
  }, [todos]);

  const deleteTodo = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'todos', id));
    } catch (err) {
      console.error('Error deleting todo', err);
      setError('Failed to delete todo.');
    }
  }, []);

  const clearCompleted = useCallback(async () => {
    const completed = todos.filter((todo) => todo.completed);
    if (completed.length === 0) return;
    try {
      const batch = writeBatch(db);
      completed.forEach((todo) => batch.delete(doc(db, 'todos', todo.id)));
      await batch.commit();
    } catch (err) {
      console.error('Error clearing completed todos', err);
      setError('Failed to clear completed todos.');
    }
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
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm border-b border-red-100 dark:border-red-900/50">
              {error}
            </div>
          )}
          <TodoInput onAddTodo={addTodo} />
          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading todos...</div>
          ) : (
            <TodoList todos={filteredTodos} onToggleTodo={toggleTodo} onDeleteTodo={deleteTodo} />
          )}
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
          <p>Synced in real time with Firebase Firestore</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
