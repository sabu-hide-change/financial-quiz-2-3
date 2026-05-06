// npm install lucide-react recharts firebase
import React, { useState, useEffect, useMemo } from 'react';
import { Check, X, Home, ChevronRight, List, AlertCircle, LogOut, BarChart2, Play, RotateCcw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let app;
let auth;
let db;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase initialization error", error);
}

const APP_ID = "QuizApp_001_TaxAndMerge";

// --- Quiz Data ---
const quizData = [
  {
    id: "q1",
    year: "オリジナル",
    text: "税効果会計に関する次の文中の空欄Ａ～Ｄに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n将来減算一時差異とは、当該一時差異が解消されるときに課税所得を（　Ａ　）する効果を持つ。また将来加算一時差異とは、当該一時差異が解消されるときに課税所得を（　Ｂ　）する効果を持つ。将来加算一時差異では、一時的な差異を（　Ｃ　）として（　Ｄ　）の部に計上する。",
    options: [
      "Ａ：増額　Ｂ：減額　Ｃ：繰延税金負債　Ｄ：貸借対照表の負債",
      "Ａ：減額　Ｂ：増額　Ｃ：繰延税金負債　Ｄ：貸借対照表の負債",
      "Ａ：減額　Ｂ：増額　Ｃ：繰延税金資産　Ｄ：貸借対照表の資産",
      "Ａ：増額　Ｂ：減額　Ｃ：繰延税金資産　Ｄ：貸借対照表の負債"
    ],
    correctAnswer: 1,
    explanation: (
      <div className="space-y-4">
        <p>税効果会計とは、法人税・住民税等の額を適切に期間配分することにより、税引前当期純利益と税金費用を合理的に対応させる手段のことをいいます。一時的に会計と税務で費用を計上するタイミングが異なる場合を、「一時差異」と呼びます。</p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-400 text-sm">
            <thead>
              <tr className="bg-orange-200">
                <th className="border border-gray-400 px-4 py-2">一時差異</th>
                <th className="border border-gray-400 px-4 py-2">仕訳科目</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-400 px-4 py-2 text-center">将来減算一時差異</td>
                <td className="border border-gray-400 px-4 py-2 text-center">繰延税金資産</td>
              </tr>
              <tr>
                <td className="border border-gray-400 px-4 py-2 text-center">将来加算一時差異</td>
                <td className="border border-gray-400 px-4 py-2 text-center">繰延税金負債</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className="list-disc pl-5 space-y-2 text-sm">
          <li><strong>繰延税金資産：</strong>将来の法人税の支払額を減額します。法人税の前払いをするという観点で、「資産」の性格をもちます。</li>
          <li><strong>繰延税金負債：</strong>将来の法人税の支払額を増額します。法人税の未払いという観点から、「負債」の性格をもちます。</li>
        </ul>
        <p className="text-sm"><strong>Ａ：減額、Ｂ：増額</strong><br/>将来減算一時差異は、将来の所得を減額する効果をもちます。また将来加算一時差異では、将来の所得を増額する効果をもちます。</p>
        <p className="text-sm"><strong>Ｃ：繰延税金負債、Ｄ：貸借対照表の負債</strong><br/>将来加算一時差異は、一時的な差異を「繰延税金負債」として貸借対照表の負債の部に計上します。</p>
      </div>
    )
  },
  {
    id: "q2",
    year: "オリジナル",
    text: "将来減算一時差異、将来加算一時差異、永久差異の説明として、最も適切なものはどれか。",
    options: [
      "将来減算一時差異の具体的な項目として、減価償却費の損金算入限度超過額、交際費の損金不算入額が挙げられる。",
      "将来減算一時差異の具体的な項目として、貸倒引当金の損金算入限度超過額、減価償却費の損金算入限度超過額が挙げられる。",
      "将来加算一時差異の具体的な項目として、貸倒引当金の損金算入限度超過額、寄付金の損金不算入額が挙げられる。",
      "永久差異の具体的な項目として、受取配当金の益金不算入額、貸倒引当金等の引当金の損金不算入額が挙げられる。"
    ],
    correctAnswer: 1,
    explanation: (
      <div className="space-y-4 text-sm">
        <p>税効果会計が適用されるかどうかによって、差異は一時差異と永久差異に分類されます。</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>将来減算一時差異：</strong>将来、一時差異が解消するときに、その期の課税所得を減額する効果をもつもの。（例：貸倒引当金等の引当金の損金不算入額、減価償却費の損金算入限度超過額など）</li>
          <li><strong>将来加算一時差異：</strong>将来、一時差異が解消するときに、その期の課税所得を増額する効果をもつもの。（例：圧縮記帳の損金算入額など）</li>
          <li><strong>永久差異：</strong>企業会計と税法の差異のうち、将来の期間において解消されない差異。税効果会計は適用されない。（例：受取配当金の益金不算入額、寄付金の損金不算入額、交際費の損金不算入額など）</li>
        </ul>
        <p><strong>イが正解：</strong>貸倒引当金、減価償却費の損金算入限度超過額はいずれも将来減算一時差異です。アの「交際費」は永久差異。ウの「寄付金」は永久差異、「貸倒引当金」は将来減算一時差異。エの「貸倒引当金」は将来減算一時差異です。</p>
      </div>
    )
  },
  {
    id: "q3",
    year: "オリジナル",
    text: "当期の税引前当期純利益は2,400,000円であった。ただし、受取配当金の益金不算入額が72,000円ある。また、前期末に設定した貸倒引当金30,000円が損金不算入となったが、当期において損金算入が認められた。法人税率を20%とするとき、当期の損益計算書に計上される法人税として、最も適切なものはどれか。",
    options: [
      "459,600円",
      "480,000円",
      "493,200円",
      "500,400円"
    ],
    correctAnswer: 0,
    explanation: (
      <div className="space-y-4">
        <p className="text-sm">会計上の利益を、税務上の所得に換算し直す手続きを「税務調整」といいます。</p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-400 text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-400 px-4 py-2">内容</th>
                <th className="border border-gray-400 px-4 py-2">金額(円)</th>
                <th className="border border-gray-400 px-4 py-2">備考</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-400 px-4 py-2">①税引前当期純利益</td>
                <td className="border border-gray-400 px-4 py-2 text-right">2,400,000</td>
                <td className="border border-gray-400 px-4 py-2">問題文より</td>
              </tr>
              <tr>
                <td className="border border-gray-400 px-4 py-2">②受取配当金益金不算入</td>
                <td className="border border-gray-400 px-4 py-2 text-right">-72,000</td>
                <td className="border border-gray-400 px-4 py-2">問題文より</td>
              </tr>
              <tr>
                <td className="border border-gray-400 px-4 py-2">③貸倒引当金損金算入</td>
                <td className="border border-gray-400 px-4 py-2 text-right">-30,000</td>
                <td className="border border-gray-400 px-4 py-2">問題文より</td>
              </tr>
              <tr>
                <td className="border border-gray-400 px-4 py-2 font-bold">④課税所得</td>
                <td className="border border-gray-400 px-4 py-2 text-right font-bold">2,298,000</td>
                <td className="border border-gray-400 px-4 py-2">①＋②＋③</td>
              </tr>
              <tr className="bg-orange-50">
                <td className="border border-gray-400 px-4 py-2 font-bold">⑤法人税額(20%)</td>
                <td className="border border-gray-400 px-4 py-2 text-right font-bold text-red-600">459,600</td>
                <td className="border border-gray-400 px-4 py-2">④×20％</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    )
  },
  {
    id: "q4",
    year: "オリジナル",
    text: "合併時の会計処理に関する次の文中の空欄Ａ～Ｄに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n国際会計基準に合わせて、平成22年4月以降に実施される企業結合から（　Ａ　）という方法で処理を行う。この方法では、合併企業が取得した被合併企業の資産及び負債を（　Ｂ　）で評価し、買収された企業の評価純資産と買収価額との差額を（　Ｃ　）という勘定に計上する。なお、（　Ｃ　）は（　Ｄ　）年以内に償却する無形固定資産になる。",
    options: [
      "Ａ：持分プーリング法　Ｂ：簿価　Ｃ：のれん　Ｄ：20",
      "Ａ：パーチェス法　Ｂ：時価　Ｃ：非支配株主持分　Ｄ：20",
      "Ａ：パーチェス法　Ｂ：時価　Ｃ：のれん　Ｄ：20",
      "Ａ：持分プーリング法　Ｂ：簿価　Ｃ：のれん　Ｄ：10"
    ],
    correctAnswer: 2,
    explanation: (
      <div className="space-y-4 text-sm">
        <p>日本では、国際会計基準に合わせて、原則<strong>パーチェス法</strong>で処理することとなっています。「持分プーリング法」は廃止されました。</p>
        <p>パーチェス法は被合併会社の資産や負債を<strong>時価評価</strong>する会計手法です。</p>
        <p>時価評価した純資産額と取得価額との間に生じる差額を<strong>のれん</strong>といいます。のれんは資産として計上され、企業会計原則では<strong>20年以内</strong>に費用として償却しなければなりません。</p>
      </div>
    )
  },
  {
    id: "q5",
    year: "オリジナル",
    text: "Ａ社はＢ社の株式を取得し吸収合併した。その結果、Ａ社は「のれん」2,000万円を計上した。Ｂ社の合併直前の資産総額は6,000万円、負債総額は4,000万円、合併時の資産の時価は7,000万円、負債の時価は4,000万円であった。Ａ社がＢ社を吸収合併した取得原価の金額として最も適切なものはどれか。",
    options: [
      "2,000万円",
      "3,000万円",
      "4,000万円",
      "5,000万円"
    ],
    correctAnswer: 3,
    explanation: (
      <div className="space-y-4 text-sm">
        <p>合併の会計では「パーチェス法」で処理を行います。資産・負債を時価で引き継ぎます。</p>
        <div className="bg-blue-50 p-4 rounded border border-blue-200">
          <p className="font-bold mb-2">のれん ＝ 取得価額（取得原価）－ 時価評価した純資産額（資産の時価 － 負債の時価）</p>
        </div>
        <p>時価評価した純資産額は、資産の時価(7,000万円) － 負債の時価(4,000万円) ＝ 3,000万円 となります。</p>
        <p>問題文より「のれん」は2,000万円なので、<br/>取得原価 ＝ 時価純資産額 ＋ のれん<br/>取得原価 ＝ 3,000万円 ＋ 2,000万円 ＝ <strong>5,000万円</strong> となります。</p>
      </div>
    )
  },
  {
    id: "q6",
    year: "オリジナル",
    text: "P社は他社議決権株式を以下のように保有している。\n・P社 → B社: 80%\n・P社 → A社: 40%\n・P社 → D社: 49% (※P社はD社の意思決定機関を支配している)\n・P社 → E社: 20%\n・B社 → C社: 70%\n・B社 → A社: 30%\n・B社 → E社: 10%\nこれらから、各会社が連結会計上でどのように扱われるか、最も不適切なものはどれか。",
    options: [
      "P社にとってA社は子会社である。",
      "P社にとってC社は子会社である。",
      "P社にとってE社は子会社でない。",
      "P社にとってD社は子会社でない。"
    ],
    correctAnswer: 3,
    explanation: (
      <div className="space-y-4 text-sm">
        <p>「連結の範囲」は「支配力基準」で決定されます。議決権の過半数を所有している場合や、40〜50%保有でも意思決定機関を支配している場合は子会社となります。</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>A社：</strong> P社(40%) ＋ P社の子会社B社(30%) ＝ 70%となり過半数を超えるため子会社。</li>
          <li><strong>C社：</strong> 子会社であるB社が過半数(70%)を保有しているためP社の子会社。</li>
          <li><strong>E社：</strong> P社(20%) ＋ B社(10%) ＝ 30%で過半数を超えず、支配要件もないため子会社ではない。</li>
          <li><strong>D社：</strong> 保有割合は49%ですが、「意思決定機関を支配している」とあるため子会社となります。したがって「D社は子会社でない」とするエが不適切（誤り）です。</li>
        </ul>
      </div>
    )
  },
  {
    id: "q7",
    year: "オリジナル",
    text: "I社はJ社の発行済株式総数の60％を7,000千円で一括取得した。\n【I社貸借対照表】諸資産100,000 / 投資7,000 / 諸負債40,000 / 資本47,000 / 利益20,000\n【J社貸借対照表】諸資産50,000 / 諸負債40,000 / 資本8,000 / 利益2,000\n\nこれに基づくI社連結貸借対照表の空欄Ａ～Ｄに入る組み合わせとして、最も適切なものを選べ。\n諸資産: 150,000 / 諸負債: 80,000\n（ Ａ ）: （ Ｂ ） / 資本金: 47,000 / 利益剰余: 20,000\n　　　　　　　　　（ Ｃ ）: （ Ｄ ）",
    options: [
      "Ａ：のれん　Ｂ：1,000　Ｃ：非支配株主持分　Ｄ：4,000",
      "Ａ：のれん　Ｂ：4,000　Ｃ：非支配株主持分　Ｄ：1,000",
      "Ａ：非支配株主持分　Ｂ：1,000　Ｃ：のれん　Ｄ：4,000",
      "Ａ：非支配株主持分　Ｂ：4,000　Ｃ：のれん　Ｄ：1,000"
    ],
    correctAnswer: 0,
    explanation: (
      <div className="space-y-4 text-sm">
        <p>連結貸借対照表の作成手順：</p>
        <p><strong>のれん（A・B）：</strong><br/>親会社I社のJ社に対する投資額（7,000千円）と、J社資本の持分の差額。<br/>持分 ＝ (J社資本金8,000 ＋ 利益2,000) × 60% ＝ 6,000千円。<br/>のれん ＝ 7,000 － 6,000 ＝ 1,000千円（資産側に計上）。</p>
        <p><strong>非支配株主持分（C・D）：</strong><br/>子会社の資本のうち親会社に帰属しない部分（今回は40%）。<br/>非支配株主持分 ＝ (J社資本金8,000 ＋ 利益2,000) × 40% ＝ 4,000千円（純資産の部に計上）。</p>
      </div>
    )
  }
];

export default function App() {
  const [appState, setAppState] = useState('login'); // login, home, quiz, result, history
  const [userId, setUserId] = useState('');
  const [inputUserId, setInputUserId] = useState('');
  const [userData, setUserData] = useState({ wrongHistory: [], reviewList: [], history: [], progressIndex: 0, progressMode: null });
  const [loading, setLoading] = useState(true);
  
  // Quiz states
  const [quizMode, setQuizMode] = useState('all');
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [sessionResults, setSessionResults] = useState([]); // {id, correct}
  
  // Resume dialog state
  const [showResumeDialog, setShowResumeDialog] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
        console.log("Firebase Auth successful");
      } catch (error) {
        console.error("Auth error", error);
      } finally {
        setLoading(false);
      }
    };
    if (auth) initAuth();
    else setLoading(false);
  }, []);

  useEffect(() => {
    if (userId) {
      fetchUserData(userId);
    }
  }, [userId]);

  const fetchUserData = async (uid) => {
    setLoading(true);
    try {
      const docRef = doc(db, APP_ID, uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData({
          wrongHistory: data?.wrongHistory || [],
          reviewList: data?.reviewList || [],
          history: data?.history || [],
          progressIndex: data?.progressIndex || 0,
          progressMode: data?.progressMode || null
        });
        console.log("User data loaded", data);
        if (data?.progressIndex > 0) {
          setShowResumeDialog(true);
        }
      } else {
        await setDoc(docRef, { wrongHistory: [], reviewList: [], history: [], progressIndex: 0, progressMode: null });
        setUserData({ wrongHistory: [], reviewList: [], history: [], progressIndex: 0, progressMode: null });
        console.log("New user document created");
      }
      setAppState('home');
    } catch (error) {
      console.error("Error fetching user data", error);
    } finally {
      setLoading(false);
    }
  };

  const saveUserData = async (updates) => {
    if (!userId) return;
    try {
      const docRef = doc(db, APP_ID, userId);
      await updateDoc(docRef, updates);
      setUserData(prev => ({ ...prev, ...updates }));
      console.log("Firestore updated", updates);
    } catch (error) {
      console.error("Error updating Firestore", error);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (inputUserId.trim()) setUserId(inputUserId.trim());
  };

  const startQuiz = async (mode, resume = false) => {
    let questions = [];
    if (mode === 'all') {
      questions = [...quizData];
    } else if (mode === 'wrong') {
      questions = quizData.filter(q => userData?.wrongHistory?.includes(q.id));
    } else if (mode === 'review') {
      questions = quizData.filter(q => userData?.reviewList?.includes(q.id));
    }

    if (questions.length === 0) {
      alert("該当する問題がありません！");
      return;
    }

    setQuizMode(mode);
    setFilteredQuestions(questions);
    setSessionResults([]);
    setSelectedOption(null);
    setShowExplanation(false);

    if (resume && userData.progressIndex > 0 && userData.progressIndex < questions.length) {
      setCurrentIndex(userData.progressIndex);
      console.log("Resuming from index", userData.progressIndex);
    } else {
      setCurrentIndex(0);
      await saveUserData({ progressIndex: 0, progressMode: mode });
    }
    
    setShowResumeDialog(false);
    setAppState('quiz');
  };

  const handleAnswer = async (optIndex) => {
    if (showExplanation) return;
    setSelectedOption(optIndex);
    setShowExplanation(true);

    const currentQ = filteredQuestions[currentIndex];
    const isCorrect = optIndex === currentQ.correctAnswer;
    
    const newSessionResults = [...sessionResults, { id: currentQ.id, correct: isCorrect }];
    setSessionResults(newSessionResults);

    let newWrongHistory = [...(userData.wrongHistory || [])];
    if (isCorrect) {
      newWrongHistory = newWrongHistory.filter(id => id !== currentQ.id);
    } else {
      if (!newWrongHistory.includes(currentQ.id)) newWrongHistory.push(currentQ.id);
    }

    await saveUserData({ 
      wrongHistory: newWrongHistory,
      progressIndex: currentIndex,
      progressMode: quizMode
    });
  };

  const toggleReview = async (qId) => {
    let newReviewList = [...(userData.reviewList || [])];
    if (newReviewList.includes(qId)) {
      newReviewList = newReviewList.filter(id => id !== qId);
    } else {
      newReviewList.push(qId);
    }
    await saveUserData({ reviewList: newReviewList });
  };

  const handleNext = async () => {
    if (currentIndex < filteredQuestions.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setSelectedOption(null);
      setShowExplanation(false);
      await saveUserData({ progressIndex: nextIndex, progressMode: quizMode });
    } else {
      // Quiz finished
      const score = sessionResults.filter(r => r.correct).length;
      const historyEntry = {
        date: new Date().toISOString(),
        score: score,
        total: filteredQuestions.length,
        mode: quizMode
      };
      
      await saveUserData({ 
        history: [...(userData.history || []), historyEntry],
        progressIndex: 0,
        progressMode: null
      });
      setAppState('result');
    }
  };

  const goHome = async () => {
    if (appState === 'quiz') {
      await saveUserData({ progressIndex: currentIndex, progressMode: quizMode });
    }
    setAppState('home');
  };

  const handleLogout = () => {
    setUserId('');
    setInputUserId('');
    setUserData({ wrongHistory: [], reviewList: [], history: [], progressIndex: 0, progressMode: null });
    setAppState('login');
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center bg-gray-50"><p className="text-xl font-bold animate-pulse text-blue-600">Loading...</p></div>;
  }

  // Render Functions
  const renderLogin = () => (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 flex justify-center items-center gap-2">
            <AlertCircle className="text-blue-500" />
            スマート問題集
          </h1>
          <p className="text-gray-500 mt-2 text-sm">税務・結合会計</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">合言葉 (ユーザーID)</label>
            <input
              type="text"
              value={inputUserId}
              onChange={(e) => setInputUserId(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="任意の合言葉を入力"
              required
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors">
            学習をはじめる
          </button>
        </form>
      </div>
    </div>
  );

  const renderHome = () => (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white shadow-sm px-4 py-4 flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-lg font-bold text-gray-800">税務・結合会計</h1>
        <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 flex items-center gap-1 text-sm">
          <LogOut size={16} /> ログアウト
        </button>
      </header>

      {showResumeDialog && userData?.progressIndex > 0 && (
        <div className="m-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow-sm animate-fade-in">
          <h2 className="font-bold text-yellow-800 mb-2 flex items-center gap-2">
            <RotateCcw size={18} /> 学習の再開
          </h2>
          <p className="text-sm text-yellow-700 mb-4">
            前回は【問題{userData.progressIndex + 1}】まで進んでいます。続きから再開しますか？
            <br />
            <span className="text-xs text-yellow-600 opacity-80">(モード: {userData.progressMode === 'all' ? 'すべての問題' : userData.progressMode === 'wrong' ? '前回不正解' : '要復習'})</span>
          </p>
          <div className="flex gap-2">
            <button onClick={() => startQuiz(userData.progressMode, true)} className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded-lg text-sm">
              続きから再開
            </button>
            <button onClick={async () => {
              await saveUserData({ progressIndex: 0, progressMode: null });
              setShowResumeDialog(false);
            }} className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-2 rounded-lg text-sm">
              破棄する
            </button>
          </div>
        </div>
      )}

      <main className="p-4 space-y-4">
        <div className="grid gap-4">
          <button onClick={() => startQuiz('all')} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left group">
            <h3 className="text-lg font-bold text-blue-700 flex items-center justify-between">
              すべての問題 ({quizData.length}問)
              <Play className="text-blue-300 group-hover:text-blue-500" />
            </h3>
            <p className="text-sm text-gray-500 mt-1">最初から最後まで順番に学習します</p>
          </button>
          
          <button onClick={() => startQuiz('wrong')} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left group disabled:opacity-50" disabled={!userData?.wrongHistory?.length}>
            <h3 className="text-lg font-bold text-red-600 flex items-center justify-between">
              前回不正解の問題 ({userData?.wrongHistory?.length || 0}問)
              <Play className="text-red-300 group-hover:text-red-500" />
            </h3>
            <p className="text-sm text-gray-500 mt-1">苦手な問題を集中して復習します</p>
          </button>

          <button onClick={() => startQuiz('review')} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left group disabled:opacity-50" disabled={!userData?.reviewList?.length}>
            <h3 className="text-lg font-bold text-green-600 flex items-center justify-between">
              要復習の問題 ({userData?.reviewList?.length || 0}問)
              <Play className="text-green-300 group-hover:text-green-500" />
            </h3>
            <p className="text-sm text-gray-500 mt-1">チェックをつけた問題を復習します</p>
          </button>
        </div>

        <div className="mt-8 bg-blue-50 p-4 rounded-lg flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-blue-900">学習履歴</p>
            <p className="text-xs text-blue-700 mt-1">{userData?.history?.length || 0}回の学習記録があります</p>
          </div>
          <button onClick={() => setAppState('history')} className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700">
            確認する
          </button>
        </div>
      </main>
    </div>
  );

  const renderQuiz = () => {
    const q = filteredQuestions[currentIndex];
    const isCorrect = selectedOption === q?.correctAnswer;

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-white shadow-sm px-4 py-3 flex justify-between items-center sticky top-0 z-10">
          <button onClick={goHome} className="text-gray-500 hover:text-gray-800"><Home size={20} /></button>
          <div className="text-sm font-bold text-gray-600">
            {currentIndex + 1} / {filteredQuestions.length}
          </div>
          <div className="w-6" /> {/* spacer */}
        </header>

        <main className="flex-1 p-4 max-w-2xl mx-auto w-full">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-4">
            <div className="flex justify-between items-center mb-3 border-b pb-2">
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">問題 {currentIndex + 1}</span>
              <span className="text-xs text-gray-400">出題年度: {q?.year}</span>
            </div>
            <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{q?.text}</p>
          </div>

          <div className="space-y-3">
            {q?.options.map((opt, idx) => {
              let btnClass = "w-full text-left p-4 rounded-xl border transition-all ";
              if (!showExplanation) {
                btnClass += "bg-white border-gray-200 hover:border-blue-400 hover:bg-blue-50";
              } else {
                if (idx === q.correctAnswer) {
                  btnClass += "bg-green-50 border-green-500 text-green-900 font-medium";
                } else if (idx === selectedOption) {
                  btnClass += "bg-red-50 border-red-500 text-red-900 opacity-70";
                } else {
                  btnClass += "bg-gray-50 border-gray-200 text-gray-400 opacity-50";
                }
              }

              return (
                <button
                  key={idx}
                  disabled={showExplanation}
                  onClick={() => handleAnswer(idx)}
                  className={btnClass}
                >
                  <div className="flex items-start gap-3">
                    <span className={`flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full text-sm font-bold ${showExplanation && idx === q.correctAnswer ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                      {['ア','イ','ウ','エ'][idx]}
                    </span>
                    <span className="pt-0.5">{opt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="mt-6 animate-fade-in pb-24">
              <div className={`p-4 rounded-t-xl text-white font-bold flex items-center gap-2 ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                {isCorrect ? <Check size={20} /> : <X size={20} />}
                {isCorrect ? '正解！' : '不正解...'}
              </div>
              <div className="bg-white border-x border-b border-gray-200 rounded-b-xl p-5 shadow-sm space-y-4">
                <div className="border-b pb-4 mb-4">
                  <h4 className="font-bold text-gray-800 mb-2">解説</h4>
                  <div className="text-gray-600">{q?.explanation}</div>
                </div>
                
                <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={userData?.reviewList?.includes(q?.id) || false}
                    onChange={() => toggleReview(q?.id)}
                    className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="font-medium text-gray-700">「要復習」にチェックする</span>
                </label>
              </div>

              <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
                <div className="max-w-2xl mx-auto">
                  <button
                    onClick={handleNext}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    {currentIndex < filteredQuestions.length - 1 ? '次の問題へ' : '結果を見る'}
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  };

  const renderResult = () => {
    const score = sessionResults.filter(r => r.correct).length;
    const total = filteredQuestions.length;
    const percentage = Math.round((score / total) * 100);

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">学習完了！</h2>
          
          <div className="relative w-32 h-32 mx-auto mb-6 flex items-center justify-center rounded-full border-8 border-gray-100">
            <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50" cy="50" r="46"
                fill="none" stroke={percentage >= 80 ? '#22c55e' : percentage >= 50 ? '#eab308' : '#ef4444'}
                strokeWidth="8"
                strokeDasharray={`${(percentage / 100) * 289} 289`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="text-center">
              <span className="text-3xl font-bold">{score}</span>
              <span className="text-gray-500">/{total}</span>
            </div>
          </div>

          <p className="text-gray-600 mb-8">
            {percentage === 100 ? '完璧です！おめでとうございます！' : 
             percentage >= 80 ? '素晴らしい！あともう少しです。' : 
             '間違えた問題は「要復習」から見直しましょう。'}
          </p>

          <button onClick={goHome} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors">
            ホームに戻る
          </button>
        </div>
      </div>
    );
  };

  const renderHistory = () => {
    const chartData = (userData?.history || []).slice(-10).map((h, i) => ({
      name: `回${i + 1}`,
      score: Math.round((h.score / h.total) * 100)
    }));

    return (
      <div className="min-h-screen bg-gray-50 pb-10">
        <header className="bg-white shadow-sm px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={goHome} className="text-gray-500"><ChevronRight size={24} className="rotate-180"/></button>
          <h1 className="text-lg font-bold text-gray-800">学習履歴</h1>
        </header>

        <main className="p-4 max-w-2xl mx-auto space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
              <p className="text-sm text-gray-500 font-medium">総学習回数</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{userData?.history?.length || 0} <span className="text-sm font-normal">回</span></p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
              <p className="text-sm text-gray-500 font-medium">要復習リスト</p>
              <p className="text-2xl font-bold text-orange-500 mt-1">{userData?.reviewList?.length || 0} <span className="text-sm font-normal">問</span></p>
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2"><BarChart2 size={16}/> 直近の正答率推移 (%)</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" fontSize={12} tickMargin={10} />
                    <YAxis domain={[0, 100]} fontSize={12} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <h3 className="text-sm font-bold text-gray-700 p-4 border-b bg-gray-50">過去の履歴</h3>
            <div className="divide-y">
              {userData?.history?.slice().reverse().map((h, i) => (
                <div key={i} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">{new Date(h.date).toLocaleDateString()} {new Date(h.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    <p className="text-sm font-medium text-gray-700">
                      モード: {h.mode === 'all' ? 'すべて' : h.mode === 'wrong' ? '前回不正解' : '要復習'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-blue-600">{h.score}<span className="text-sm text-gray-400 font-normal">/{h.total}</span></p>
                  </div>
                </div>
              ))}
              {(!userData?.history || userData.history.length === 0) && (
                <p className="p-6 text-center text-gray-400 text-sm">学習履歴がありません</p>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  };

  // Main Router
  return (
    <div className="font-sans text-gray-900 antialiased selection:bg-blue-200">
      {appState === 'login' && renderLogin()}
      {appState === 'home' && renderHome()}
      {appState === 'quiz' && renderQuiz()}
      {appState === 'result' && renderResult()}
      {appState === 'history' && renderHistory()}
    </div>
  );
}