/**
 * IndexedDBを使ったローカルデータ永続化モジュール
 * 写真・児童・カスタム感情をすべて端末内に保存する（外部送信なし）
 */
window.AppDB = (() => {
  const DB_NAME = 'DonnaKimochiDB';
  const DB_VERSION = 1;
  let dbInstance = null;

  function open() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('students')) {
          db.createObjectStore('students', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('emotions')) {
          db.createObjectStore('emotions', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('records')) {
          const recordStore = db.createObjectStore('records', { keyPath: 'id' });
          recordStore.createIndex('studentId', 'studentId', { unique: false });
          recordStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async function getAll(storeName) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function put(storeName, item) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(item);
      req.onsuccess = () => resolve(item);
      req.onerror = () => reject(req.error);
    });
  }

  async function remove(storeName, id) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async function getRecordsByStudent(studentId) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('records', 'readonly');
      const store = tx.objectStore('records');
      const index = store.index('studentId');
      const req = index.getAll(studentId);
      req.onsuccess = () => {
        const list = req.result || [];
        list.sort((a, b) => b.createdAt - a.createdAt);
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function initDefaultsIfNeeded() {
    const existingEmotions = await getAll('emotions');
    if (existingEmotions.length === 0) {
      for (const emo of window.AppData.DEFAULT_EMOTIONS) {
        await put('emotions', emo);
      }
    }

    const existingStudents = await getAll('students');
    if (existingStudents.length === 0) {
      for (const st of window.AppData.DEFAULT_STUDENTS) {
        await put('students', st);
      }
    }
  }

  return {
    open,
    initDefaultsIfNeeded,
    getStudents: () => getAll('students'),
    saveStudent: (student) => put('students', student),
    deleteStudent: async (studentId) => {
      const records = await getRecordsByStudent(studentId);
      for (const r of records) {
        await remove('records', r.id);
      }
      await remove('students', studentId);
    },
    getEmotions: () => getAll('emotions'),
    saveEmotion: (emotion) => put('emotions', emotion),
    deleteEmotion: (emotionId) => remove('emotions', emotionId),
    getRecordsByStudent,
    saveRecord: (record) => put('records', record),
    deleteRecord: (recordId) => remove('records', recordId)
  };
})();
