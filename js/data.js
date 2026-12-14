/**
 * デフォルトの感情データと児童サンプルデータ
 */
window.AppData = (() => {
  const DEFAULT_EMOTIONS = [
    {
      id: 'happy',
      label: 'うれしい',
      kanjiLabel: '嬉しい',
      image: 'assets/emotions/happy.png',
      color: '#FFB703',
      bgColor: '#FFF8E1',
      words: ['うれしい', 'にこにこ', 'わらった', 'たのしい', 'やったー', 'えがお'],
      isDefault: true
    },
    {
      id: 'angry',
      label: 'おこる',
      kanjiLabel: '怒る',
      image: 'assets/emotions/angry.png',
      color: '#E63946',
      bgColor: '#FFEBEE',
      words: ['おこる', 'ぷんぷん', 'おこった', 'むかっ', 'いやだ', 'いらいら'],
      isDefault: true
    },
    {
      id: 'cry',
      label: 'なく',
      kanjiLabel: '泣く',
      image: 'assets/emotions/cry.png',
      color: '#219EBC',
      bgColor: '#E1F5FE',
      words: ['なく', 'えーん', 'しくしく', 'ないた', 'かなしい', 'なみだ'],
      isDefault: true
    },
    {
      id: 'surprise',
      label: 'びっくり',
      kanjiLabel: 'びっくり',
      image: 'assets/emotions/surprise.png',
      color: '#FB8500',
      bgColor: '#FFF3E0',
      words: ['びっくり', 'わっ', 'おどろいた', 'どきっ', 'えーっ', 'すごい'],
      isDefault: true
    },
    {
      id: 'scared',
      label: 'こわい',
      kanjiLabel: '怖い',
      image: 'assets/emotions/scared.png',
      color: '#7B2CBF',
      bgColor: '#F3E5F5',
      words: ['こわい', 'ぶるぶる', 'どきどき', 'こわかった', 'びくっ', 'たすけて'],
      isDefault: true
    },
    {
      id: 'shy',
      label: 'はずかしい',
      kanjiLabel: '恥ずかしい',
      image: 'assets/emotions/shy.png',
      color: '#F06292',
      bgColor: '#FCE4EC',
      words: ['はずかしい', 'てれる', 'もじもじ', 'えへへ', 'あつい', 'はずかしかった'],
      isDefault: true
    }
  ];

  const AVATAR_OPTIONS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦁', '🐸', '🐧', '🐣', '🦊', '🐵', '🐨'];

  const DEFAULT_STUDENTS = [
    {
      id: 'student-1',
      name: 'さくら',
      avatar: '🐰',
      enabledEmotionIds: ['happy', 'angry', 'cry', 'surprise', 'scared', 'shy'],
      createdAt: Date.now()
    },
    {
      id: 'student-2',
      name: 'たろう',
      avatar: '🐻',
      enabledEmotionIds: ['happy', 'angry', 'cry'],
      createdAt: Date.now() + 1
    }
  ];

  return {
    DEFAULT_EMOTIONS,
    AVATAR_OPTIONS,
    DEFAULT_STUDENTS
  };
})();
