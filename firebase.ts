import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, push, onValue, update, remove } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyCPJfiPuXV_jWD5hM_x7AB2X9gtsX6lBGE",
  authDomain: "average-game-448ac.firebaseapp.com",
  databaseURL: "https://average-game-448ac-default-rtdb.firebaseio.com",
  projectId: "average-game-448ac",
  storageBucket: "average-game-448ac.appspot.com",
  messagingSenderId: "184831556477",
  appId: "1:184831556477:web:1ee0cffc102a50677caa14",
  measurementId: "G-N4LQ1KH5W0"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

export interface Player {
  id: string;
  name: string;
  score: number;
  choice?: number;
  isEliminated: boolean;
  stake: number;
}

export { ref, set, push, onValue, update, remove };