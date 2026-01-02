import React, { useState, useEffect, useMemo } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Play, 
  RotateCcw, 
  BookOpen, 
  CheckSquare, 
  ArrowRight,
  List,
  Trophy
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

// --- データ定義 (全7問: 2-3 税務・結合会計) ---

const problemData = [
  {
    id: 1,
    category: "税効果会計",
    question: "税効果会計に関する次の文中の空欄Ａ～Ｄに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n将来減算一時差異とは、当該一時差異が解消されるときに課税所得を（　Ａ　）する効果を持つ。また将来加算一時差異とは、当該一時差異が解消されるときに課税所得を（　Ｂ　）する効果を持つ。将来加算一時差異では、一時的な差異を（　Ｃ　）として（　Ｄ　）の部に計上する。",
    options: [
      "Ａ：増額　Ｂ：減額　Ｃ：繰延税金負債　Ｄ：貸借対照表の負債",
      "Ａ：減額　Ｂ：増額　Ｃ：繰延税金負債　Ｄ：貸借対照表の負債",
      "Ａ：減額　Ｂ：増額　Ｃ：繰延税金資産　Ｄ：貸借対照表の資産",
      "Ａ：増額　Ｂ：減額　Ｃ：繰延税金資産　Ｄ：貸借対照表の負債"
    ],
    correctAnswer: 1,
    explanation: `
      <p class="font-bold mb-2">正解：イ</p>
      <div class="my-4 overflow-x-auto border rounded-lg">
        <table class="min-w-full text-sm text-left">
          <thead class="bg-orange-50">
            <tr>
              <th class="p-2 border">一時差異</th>
              <th class="p-2 border">解消時の効果</th>
              <th class="p-2 border">仕訳科目</th>
              <th class="p-2 border">区分</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="p-2 border">将来減算一時差異</td>
              <td class="p-2 border text-red-600">減額(A)</td>
              <td class="p-2 border">繰延税金資産</td>
              <td class="p-2 border">資産</td>
            </tr>
            <tr>
              <td class="p-2 border">将来加算一時差異</td>
              <td class="p-2 border text-blue-600">増額(B)</td>
              <td class="p-2 border font-bold">繰延税金負債(C)</td>
              <td class="p-2 border font-bold">負債(D)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="mb-2"><strong>● 繰延税金資産：</strong> 将来の法人税を減らす効果があり、税金を前払いする性格から「資産」となります。</p>
      <p class="mb-2"><strong>● 繰延税金負債：</strong> 将来の法人税を増やす効果があり、税金の未払いという性格から「負債」となります。</p>
    `
  },
  {
    id: 2,
    category: "一時差異と永久差異",
    question: "将来減算一時差異、将来加算一時差異、永久差異の説明として、最も適切なものはどれか。",
    options: [
      "将来減算一時差異の具体的な項目として、減価償却費の損金算入限度超過額、交際費の損金不算入額が挙げられる。",
      "将来減算一時差異の具体的な項目として、貸倒引当金の損金算入限度超過額、減価償却費の損金算入限度超過額が挙げられる。",
      "将来加算一時差異の具体的な項目として、貸倒引当金の損金算入限度超過額、寄付金の損金不算入額が挙げられる。",
      "永久差異の具体的な項目として、受取配当金の益金不算入額、貸倒引当金等の引当金の損金不算入額が挙げられる。"
    ],
    correctAnswer: 1,
    explanation: `
      <p class="font-bold mb-2">正解：イ</p>
      <p class="mb-2"><strong>ア ×：</strong> 「交際費の損金不算入額」は<strong>永久差異</strong>です。公平な課税のため制限があり、ズレは永久に埋まりません。</p>
      <p class="mb-2 text-red-600"><strong>イ ○：</strong> 貸倒引当金や減価償却費の限度超過額は、当期は損金にならなくても次期以降に繰り越され、長期的にズレが解消されるため<strong>一時差異（将来減算）</strong>となります。</p>
      <p class="mb-2"><strong>ウ ×：</strong> 寄付金の損金不算入額は<strong>永久差異</strong>です。</p>
      <p class="mb-2"><strong>エ ×：</strong> 引当金の損金不算入額は<strong>将来減算一時差異</strong>です。受取配当金の益金不算入は二重課税防止のためであり、永久差異で正しいです。</p>
    `
  },
  {
    id: 3,
    category: "税効果会計の計算",
    question: "税引前当期純利益 2,400,000円、受取配当金の益金不算入額 72,000円、貸倒引当金の損金算入(認容) 30,000円、法人税率 20% の場合、損益計算書に計上される法人税額はいくらか。",
    options: [
      "459,600円",
      "480,000円",
      "493,200円",
      "500,400円"
    ],
    correctAnswer: 0,
    explanation: `
      <p class="font-bold mb-2">正解：ア</p>
      <p class="mb-2">会計上の利益を税務上の所得に直して計算します。</p>
      <div class="bg-gray-100 p-3 rounded mb-2 text-sm">
        <p>1. 税引前当期純利益： 2,400,000</p>
        <p>2. 受取配当金(益金不算入)： △72,000</p>
        <p>3. 貸倒引当金(損金算入)： △30,000</p>
        <p class="border-t border-gray-300 mt-1 pt-1"><strong>課税所得： 2,298,000</strong></p>
        <p class="text-blue-600 font-bold mt-2">法人税(20%)： 2,298,000 × 0.2 = 459,600円</p>
      </div>
      <p class="text-xs text-gray-500">※益金不算入と損金算入は、課税所得を減少させ、税額を減らす効果があります。</p>
    `
  },
  {
    id: 4,
    category: "合併会計",
    question: "合併時の会計処理に関する次の文中の空欄Ａ～Ｄに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n平成22年4月以降、（　Ａ　）という方法で処理を行う。この方法では、被合併企業の資産及び負債を（　Ｂ　）で評価し、評価純資産と買収価額との差額を（　Ｃ　）に計上する。（　Ｃ　）は（　Ｄ　）年以内に償却する無形固定資産になる。",
    options: [
      "Ａ：持分プーリング法　Ｂ：簿価　Ｃ：のれん　Ｄ：20",
      "Ａ：パーチェス法　Ｂ：時価　Ｃ：非支配株主持分　Ｄ：20",
      "Ａ：パーチェス法　Ｂ：時価　Ｃ：のれん　Ｄ：20",
      "Ａ：持分プーリング法　Ｂ：簿価　Ｃ：のれん　Ｄ：10"
    ],
    correctAnswer: 2,
    explanation: `
      <p class="font-bold mb-2">正解：ウ</p>
      <p class="mb-2"><strong>A, B: パーチェス法・時価</strong><br/>現在の日本の会計基準（国際基準に合わせ）では、持分プーリング法を廃止し、パーチェス法に一本化されています。これは時価評価を基本とする方法です。</p>
      <p class="mb-2"><strong>C, D: のれん・20年</strong><br/>時価評価した純資産額と買収価額の差額は「のれん」として計上し、20年以内に規則的に償却します。</p>
    `
  },
  {
    id: 5,
    category: "合併会計の計算",
    question: "Ａ社はＢ社を吸収合併した。Ｂ社の合併時の資産時価 7,000万円、負債時価 4,000万円であった。この合併によりＡ社は「のれん」2,000万円を計上した。Ａ社がＢ社を吸収合併した「取得原価（対価）」はいくらか。",
    options: [
      "2,000万円",
      "3,000万円",
      "4,000万円",
      "5,000万円"
    ],
    correctAnswer: 3,
    explanation: `
      <p class="font-bold mb-2">正解：エ</p>
      <div class="bg-blue-50 p-4 rounded text-sm space-y-2">
        <p><strong>1. 時価評価純資産を求める：</strong></p>
        <p>資産時価(7,000万) － 負債時価(4,000万) ＝ <strong>3,000万円</strong></p>
        <p><strong>2. 取得原価を求める：</strong></p>
        <p>パーチェス法では、[取得原価 ＝ 時価純資産 ＋ のれん] となります。</p>
        <p class="font-bold text-lg text-blue-700">3,000万 ＋ 2,000万 ＝ 5,000万円</p>
      </div>
    `
  },
  {
    id: 6,
    category: "連結の範囲",
    question: "P社はB社株式の80％、D社株式の49％を保有している。B社はC社株式の70％、A社株式の30％を保有している。P社はD社の意思決定機関を支配している。次のうち、不適切な記述はどれか。",
    options: [
      "P社にとってA社は子会社である。",
      "P社にとってC社は子会社である。",
      "P社にとってE社は子会社でない。（※B社が10％保有、P社が20％保有の場合）",
      "P社にとってD社は子会社でない。"
    ],
    correctAnswer: 3,
    explanation: `
      <p class="font-bold mb-2">正解：エ</p>
      <p class="mb-2"><strong>支配力基準</strong>により判定します。</p>
      <ul class="list-disc pl-5 space-y-1 text-sm">
        <li><strong>A社：</strong> P社(40%)+子会社B社(30%)＝70%保有。過半数なので子会社です。</li>
        <li><strong>C社：</strong> 子会社B社が70%保有。間接的に支配しているため子会社です。</li>
        <li><strong>E社：</strong> P社(20%)+B社(10%)＝30%保有。過半数に達しないため子会社ではありません。</li>
        <li class="text-red-600 font-bold"><strong>D社：</strong> 49%保有ですが、問題文に「意思決定機関を支配している」とあります。40%以上保有し、かつ支配の事実がある場合は子会社とみなされます。よって「子会社でない」とする記述は誤りです。</li>
      </ul>
    `
  },
  {
    id: 7,
    category: "連結財務諸表",
    question: "I社はJ社の株式の60％を7,000千円で取得した。J社の資本金は8,000、利益剰余金は2,000である。連結貸借対照表の(A)のれん、(C)非支配株主持分の金額として、正しい組み合わせはどれか。",
    options: [
      "Ａ：のれん 1,000　 / Ｃ：非支配株主持分 4,000",
      "Ａ：のれん 4,000　 / Ｃ：非支配株主持分 1,000",
      "Ａ：非支配株主持分 1,000 / Ｃ：のれん 4,000",
      "Ａ：非支配株主持分 4,000 / Ｃ：のれん 1,000"
    ],
    correctAnswer: 0,
    explanation: `
      <p class="font-bold mb-2">正解：ア</p>
      <div class="space-y-4 text-sm">
        <div class="border p-3 rounded bg-orange-50">
          <p class="font-bold border-b mb-1">C：非支配株主持分の計算</p>
          <p>子会社J社の全資本（8,000 + 2,000 = 10,000）のうち、親会社以外の持分(40%)です。</p>
          <p class="font-bold">10,000 × 40% ＝ 4,000</p>
        </div>
        <div class="border p-3 rounded bg-blue-50">
          <p class="font-bold border-b mb-1">A：のれんの計算</p>
          <p>投資額(7,000) と、親会社持分の差額です。</p>
          <p>親会社持分 ＝ 10,000 × 60% ＝ 6,000</p>
          <p class="font-bold">のれん ＝ 7,000 － 6,000 ＝ 1,000</p>
        </div>
      </div>
    `
  }
];

// --- コンポーネント実装 ---

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('menu'); 
  const [quizMode, setQuizMode] = useState('all'); 
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [filteredProblems, setFilteredProblems] = useState([]);
  const [userAnswers, setUserAnswers] = useState({}); 
  const [reviewFlags, setReviewFlags] = useState({}); 
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  // 初期ロード
  useEffect(() => {
    const savedAnswers = JSON.parse(localStorage.getItem('app_financial_2_3_new_answers')) || {};
    const savedReviews = JSON.parse(localStorage.getItem('app_financial_2_3_new_reviews')) || {};
    setUserAnswers(savedAnswers);
    setReviewFlags(savedReviews);
  }, []);

  // 保存
  useEffect(() => {
    localStorage.setItem('app_financial_2_3_new_answers', JSON.stringify(userAnswers));
    localStorage.setItem('app_financial_2_3_new_reviews', JSON.stringify(reviewFlags));
  }, [userAnswers, reviewFlags]);

  const startQuiz = (mode) => {
    let targets = [];
    if (mode === 'all') {
      targets = problemData;
    } else if (mode === 'wrong') {
      targets = problemData.filter(p => {
        const hist = userAnswers[p.id];
        return hist && !hist.isCorrect;
      });
    } else if (mode === 'review') {
      targets = problemData.filter(p => reviewFlags[p.id]);
    }

    if (targets.length === 0) {
      alert("対象となる問題がありません。");
      return;
    }

    setQuizMode(mode);
    setFilteredProblems(targets);
    setCurrentProblemIndex(0);
    setShowExplanation(false);
    setSelectedOption(null);
    setCurrentScreen('quiz');
  };

  const handleAnswer = (optionIndex) => {
    setSelectedOption(optionIndex);
    const problem = filteredProblems[currentProblemIndex];
    const isCorrect = optionIndex === problem.correctAnswer;
    
    setUserAnswers(prev => ({
      ...prev,
      [problem.id]: {
        answerIndex: optionIndex,
        isCorrect: isCorrect,
        timestamp: new Date().toISOString()
      }
    }));
    
    setShowExplanation(true);
  };

  const nextProblem = () => {
    if (currentProblemIndex < filteredProblems.length - 1) {
      setCurrentProblemIndex(prev => prev + 1);
      setShowExplanation(false);
      setSelectedOption(null);
    } else {
      setCurrentScreen('result');
    }
  };

  const toggleReview = (problemId) => {
    setReviewFlags(prev => {
      const newVal = !prev[problemId];
      return { ...prev, [problemId]: newVal };
    });
  };

  const stats = useMemo(() => {
    const total = problemData.length;
    const answeredCount = Object.keys(userAnswers).length;
    const correctCount = Object.values(userAnswers).filter(a => a.isCorrect).length;
    const reviewCount = Object.values(reviewFlags).filter(Boolean).length;
    return { total, answeredCount, correctCount, reviewCount };
  }, [userAnswers, reviewFlags]);

  if (currentScreen === 'menu') {
    const pieData = [
      { name: '正解', value: stats.correctCount, color: '#4ade80' },
      { name: '不正解/未回答', value: stats.total - stats.correctCount, color: '#f87171' },
    ];

    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-4 font-sans">
        <div className="max-w-xl mx-auto space-y-6">
          <header className="text-center py-6">
            <h1 className="text-2xl font-bold text-slate-700">税務・結合会計 2-3</h1>
            <p className="text-slate-500 text-sm mt-1">スマート問題集</p>
          </header>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center">
            <h2 className="text-lg font-semibold mb-4 w-full flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" /> 学習状況
            </h2>
            <div className="w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-8 text-center mt-2 w-full">
              <div>
                <p className="text-2xl font-bold text-green-500">{stats.correctCount}<span className="text-sm text-gray-400">/{stats.total}</span></p>
                <p className="text-xs text-gray-500">正解数</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-500">{stats.reviewCount}</p>
                <p className="text-xs text-gray-500">要復習</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3">
            <button 
              onClick={() => startQuiz('all')}
              className="flex items-center justify-between p-4 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition active:scale-95"
            >
              <div className="flex items-center gap-3">
                <Play className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-bold">全ての問題を解く</div>
                  <div className="text-xs opacity-90">全{problemData.length}問</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => startQuiz('wrong')}
                className="flex flex-col items-center justify-center p-4 bg-white border-2 border-red-100 text-red-600 rounded-xl hover:bg-red-50 transition active:scale-95"
              >
                <RotateCcw className="w-6 h-6 mb-2" />
                <span className="font-bold text-sm">前回 × のみ</span>
              </button>
              <button 
                onClick={() => startQuiz('review')}
                className="flex flex-col items-center justify-center p-4 bg-white border-2 border-orange-100 text-orange-600 rounded-xl hover:bg-orange-50 transition active:scale-95"
              >
                <CheckSquare className="w-6 h-6 mb-2" />
                <span className="font-bold text-sm">要復習のみ</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b flex items-center gap-2">
              <List className="w-4 h-4 text-slate-500" />
              <h3 className="font-semibold text-slate-700 text-sm">問題一覧</h3>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y">
              {problemData.map((p, idx) => {
                const hist = userAnswers[p.id];
                const isReview = reviewFlags[p.id];
                return (
                  <div key={p.id} className="p-3 flex items-center justify-between hover:bg-slate-50 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded text-xs text-gray-500 font-mono">
                        {p.id}
                      </span>
                      <span className="truncate max-w-[200px] text-slate-600">
                        {p.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isReview && <AlertCircle className="w-4 h-4 text-orange-400" />}
                      {hist ? (
                        hist.isCorrect ? 
                          <CheckCircle className="w-4 h-4 text-green-500" /> : 
                          <XCircle className="w-4 h-4 text-red-500" />
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === 'quiz') {
    const problem = filteredProblems[currentProblemIndex];
    const isLast = currentProblemIndex === filteredProblems.length - 1;
    const progress = ((currentProblemIndex + 1) / filteredProblems.length) * 100;

    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 pb-20 font-sans">
        <div className="sticky top-0 bg-white shadow-sm z-10">
          <div className="h-1 bg-gray-200 w-full">
            <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="flex items-center justify-between p-4 max-w-2xl mx-auto">
            <button onClick={() => setCurrentScreen('menu')} className="text-sm text-gray-500 hover:text-gray-800">中断する</button>
            <span className="font-bold text-slate-700">Q. {currentProblemIndex + 1} / {filteredProblems.length}</span>
            <span className="text-xs text-blue-600 font-medium px-2 py-1 bg-blue-50 rounded-full">{problem.category}</span>
          </div>
        </div>

        <div className="max-w-2xl mx-auto p-4 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <p className="text-lg font-medium leading-relaxed whitespace-pre-wrap">{problem.question}</p>
          </div>

          <div className="grid gap-3">
            {problem.options.map((opt, idx) => {
              let btnClass = "p-4 text-left rounded-xl border-2 transition-all ";
              if (showExplanation) {
                if (idx === problem.correctAnswer) {
                  btnClass += "bg-green-50 border-green-500 text-green-800";
                } else if (idx === selectedOption) {
                  btnClass += "bg-red-50 border-red-500 text-red-800";
                } else {
                  btnClass += "bg-white border-transparent shadow-sm opacity-50";
                }
              } else {
                btnClass += "bg-white border-transparent shadow-sm hover:border-blue-200 active:scale-[0.99]";
              }

              return (
                <button 
                  key={idx}
                  disabled={showExplanation}
                  onClick={() => handleAnswer(idx)}
                  className={btnClass}
                >
                  <div className="flex gap-3">
                    <span className="font-bold font-mono text-gray-400">{['ア','イ','ウ','エ'][idx]}</span>
                    <span>{opt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className={`p-4 rounded-xl mb-4 text-center font-bold text-white shadow-md ${selectedOption === problem.correctAnswer ? 'bg-green-500' : 'bg-red-500'}`}>
                {selectedOption === problem.correctAnswer ? '正解！' : '不正解...'}
              </div>

              <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm text-slate-800">
                <div className="flex items-center gap-2 mb-3 text-blue-800 font-bold border-b border-blue-200 pb-2">
                  <BookOpen className="w-5 h-5" /> 解説
                </div>
                <div 
                  className="text-sm leading-relaxed explanation-content"
                  dangerouslySetInnerHTML={{ __html: problem.explanation }} 
                />
              </div>

              <label className="flex items-center gap-3 p-4 bg-white mt-4 rounded-xl shadow-sm border border-orange-100 cursor-pointer hover:bg-orange-50 transition">
                <input 
                  type="checkbox" 
                  checked={!!reviewFlags[problem.id]} 
                  onChange={() => toggleReview(problem.id)}
                  className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500"
                />
                <span className="font-bold text-slate-700">あとで復習する（チェック）</span>
              </label>

              <button 
                onClick={nextProblem}
                className="w-full mt-6 py-4 bg-slate-800 text-white font-bold rounded-xl shadow-lg hover:bg-slate-900 transition active:scale-95 flex items-center justify-center gap-2"
              >
                {isLast ? '結果を見る' : '次の問題へ'} <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (currentScreen === 'result') {
    const sessionCorrect = filteredProblems.filter(p => {
       const h = userAnswers[p.id];
       return h && h.isCorrect;
    }).length;
    
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
            <Trophy className="w-10 h-10 text-yellow-500" />
          </div>
          
          <div>
            <h2 className="text-2xl font-bold text-slate-800">お疲れ様でした！</h2>
            <p className="text-slate-500 mt-2">今回の正解率</p>
            <div className="text-5xl font-black text-blue-600 mt-2">
              {Math.round((sessionCorrect / filteredProblems.length) * 100)}%
            </div>
            <p className="text-sm text-gray-400 mt-1">
              {sessionCorrect} / {filteredProblems.length} 問正解
            </p>
          </div>

          <button 
            onClick={() => setCurrentScreen('menu')}
            className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow hover:bg-blue-700 transition"
          >
            メニューに戻る
          </button>
        </div>
      </div>
    );
  }

  return null;
}