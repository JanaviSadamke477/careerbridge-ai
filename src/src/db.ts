import { db } from './firebase';
import {
  collection, addDoc, onSnapshot,
  query, orderBy, limit, serverTimestamp
} from 'firebase/firestore';
import type { AnalysisResult, LeaderboardEntry, StudentInput } from './types';

export async function saveAnalysis(input: StudentInput, result: AnalysisResult) {
  await addDoc(collection(db, 'analyses'), {
    ...input, ...result,
    timestamp: serverTimestamp(),
  });
  await addDoc(collection(db, 'leaderboard'), {
    name: input.name,
    score: result.gapScore,
    role: input.targetRoles[0],
    timestamp: serverTimestamp(),
  });
}

export function listenLeaderboard(callback: (entries: LeaderboardEntry[]) => void) {
  const q = query(
    collection(db, 'leaderboard'),
    orderBy('score', 'desc'),
    limit(10)
  );
  return onSnapshot(q, (snap) => {
    const entries = snap.docs.map(doc => ({
      id: doc.id, ...doc.data()
    })) as LeaderboardEntry[];
    callback(entries);
  });
}