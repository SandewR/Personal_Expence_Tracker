import type { SQLiteDatabase } from 'expo-sqlite';

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL CHECK (amount > 0),
      category TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);

  console.log('Expenses table is ready');
}

export type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
};

export async function addExpense(
  db: SQLiteDatabase,
  title: string,
  amount: number,
  category: string
) {
  const date = new Date().toISOString().split('T')[0];

  const result = await db.runAsync(
    'INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)',
    [title, amount, category, date]
  );

  return result.lastInsertRowId;
}

export async function getExpenseById(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Expense>(
    'SELECT id, title, amount, category, date FROM expenses WHERE id = ?',
    [id]
  );
}
const expenseFilter = `
  WHERE (? = 'All' OR category = ?)
    AND title LIKE ?
`;

export function getFilteredExpenses(
  db: SQLiteDatabase,
  selectedFilter: string,
  searchQuery: string
) {
  return db.getAllAsync<Expense>(
    `SELECT * FROM expenses ${expenseFilter} ORDER BY date DESC, id DESC`,
    [selectedFilter, selectedFilter, `%${searchQuery.trim()}%`]
  );
}

export async function getFilteredTotal(
  db: SQLiteDatabase,
  selectedFilter: string,
  searchQuery: string
) {
  const row = await db.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(amount) AS total FROM expenses ${expenseFilter}`,
    [selectedFilter, selectedFilter, `%${searchQuery.trim()}%`]
  );

  return row?.total ?? 0;
}

export async function deleteExpense(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
}

export async function updateExpense(
  db: SQLiteDatabase,
  id: number,
  title: string,
  amount: number,
  category: string
) {
  await db.runAsync(
    'UPDATE expenses SET title = ?, amount = ?, category = ? WHERE id = ?',
    [title, amount, category, id]
  );
}