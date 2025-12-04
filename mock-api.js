// mock-api.js
// 预留后端接口层：当前返回本地 mock 数据，后期可替换为真实接口请求（如 fetch / axios）

const MockApi = (() => {
  const elderProfile = {
    name: "张阿姨",
    age: 78,
    gender: "女",
    address: "上海市浦东新区××小区 3 号楼",
    contact: "女儿 · 张琳  138****5620",
    chronic: ["高血压", "2 型糖尿病"],
    allergy: ["青霉素"],
    risk: "跌倒风险偏高，夜间需重点关注。",
  };

  const medicalHistory = [
    {
      id: 1,
      title: "复查血压与血糖",
      time: "2025-11-12 09:30",
      desc: "血压控制良好，调整晚间用药剂量。",
    },
    {
      id: 2,
      title: "腰椎复查",
      time: "2025-09-03 14:00",
      desc: "建议减少久坐，配合轻度康复运动。",
    },
  ];

  const caregivers = [
    {
      id: 1,
      name: "李雪",
      gender: "女",
      years: 6,
      score: 4.9,
      distance: "1.2km",
      tags: ["陪诊", "中医护理基础", "长期照护"],
      skills: "擅长血压血糖监测、术后基础护理，了解简单中医调理理念。",
      services: "日间照护 / 夜间陪护 / 陪诊服务",
      timeRange: "7:00 - 21:00",
      certificate: "护工上岗证 / 老年照护培训证书",
    },
    {
      id: 2,
      name: "王强",
      gender: "男",
      years: 8,
      score: 4.8,
      distance: "2.5km",
      tags: ["康复训练", "伤口护理"],
      skills: "术后康复训练指导，基础康复按摩，情绪安抚能力强。",
      services: "上门康复 / 术后陪护",
      timeRange: "全天，可轮夜班",
      certificate: "护工证 / 康复辅助证书",
    },
    {
      id: 3,
      name: "赵敏",
      gender: "女",
      years: 4,
      score: 4.7,
      distance: "800m",
      tags: ["慢病管理", "血糖监测"],
      skills: "擅长糖尿病老人饮食管理和情绪陪伴。",
      services: "日常陪护 / 饮食管理",
      timeRange: "9:00 - 19:00",
      certificate: "护工证",
    },
  ];

  const serviceTimeline = [
    { id: 1, title: "已接单", time: "09:00", desc: "护工已确认本次服务预约。" },
    { id: 2, title: "已出发", time: "09:20", desc: "护工正前往老人住所途中。" },
    { id: 3, title: "已到达", time: "09:45", desc: "护工已到达并开始陪护服务。" },
  ];

  const clockRecords = [
    {
      id: 1,
      time: "09:50",
      text: "完成老人晨间洗漱与简单肢体活动。",
      media: "现场照片 × 2",
    },
    {
      id: 2,
      time: "11:30",
      text: "按医生建议协助服药，并记录血压血糖值。",
      media: "血压数值截图 × 1",
    },
  ];

  const knowledgeArticles = [
    {
      id: 1,
      category: "surgery",
      title: "老年人术后家庭护理要点",
      summary: "围绕“休息、饮食、用药、复查”四个方面，帮助家属做好在家术后护理。",
      duration: "5 分钟",
      liked: false,
      collected: false,
    },
    {
      id: 2,
      category: "chronic",
      title: "高血压老人日常管理 6 个关键细节",
      summary: "从饮食、运动、用药依从性等角度介绍高血压老人的家庭管理方法。",
      duration: "4 分钟",
      liked: false,
      collected: false,
    },
    {
      id: 3,
      category: "tcm",
      title: "什么是“阳虚质”？如何在日常生活中调理",
      summary: "常见表现为畏寒怕冷、手脚冰凉，介绍适合阳虚体质的饮食与作息建议。",
      duration: "6 分钟",
      liked: false,
      collected: false,
    },
  ];

  const userProfile = {
    name: "张琳",
    role: "家属",
    phone: "138****5620",
    city: "上海 · 浦东新区",
  };

  const orderHistory = [
    {
      id: 1,
      title: "日间陪护服务 · 李雪",
      time: "2025-11-20 09:00-18:00",
      status: "已完成",
    },
    {
      id: 2,
      title: "复诊陪诊服务 · 王强",
      time: "2025-10-02 08:30-12:00",
      status: "已完成",
    },
  ];

  const favorites = [];

  // 下面这些方法预留为后端接口封装，当前为 Promise 包裹的本地数据模拟

  function getElderProfile() {
    return Promise.resolve({ ...elderProfile });
  }

  function getMedicalHistory() {
    return Promise.resolve([...medicalHistory]);
  }

  function getCaregivers() {
    return Promise.resolve([...caregivers]);
  }

  function getCaregiverById(id) {
    return Promise.resolve(caregivers.find((c) => c.id === id) || caregivers[0]);
  }

  function getServiceTimeline() {
    return Promise.resolve([...serviceTimeline]);
  }

  function getClockRecords() {
    return Promise.resolve([...clockRecords]);
  }

  function addClockRecord(record) {
    clockRecords.push({ id: Date.now(), ...record });
    return Promise.resolve();
  }

  function getKnowledgeArticles() {
    return Promise.resolve([...knowledgeArticles]);
  }

  function toggleArticleCollect(id) {
    const item = knowledgeArticles.find((a) => a.id === id);
    if (item) item.collected = !item.collected;
    return Promise.resolve(item);
  }

  function toggleArticleLike(id) {
    const item = knowledgeArticles.find((a) => a.id === id);
    if (item) item.liked = !item.liked;
    return Promise.resolve(item);
  }

  function getUserProfile() {
    return Promise.resolve({ ...userProfile });
  }

  function getOrderHistory() {
    return Promise.resolve([...orderHistory]);
  }

  function getFavorites() {
    return Promise.resolve([...favorites]);
  }

  function addFavoriteArticle(article) {
    if (!favorites.find((f) => f.id === article.id)) {
      favorites.push(article);
    }
    return Promise.resolve();
  }

  return {
    getElderProfile,
    getMedicalHistory,
    getCaregivers,
    getCaregiverById,
    getServiceTimeline,
    getClockRecords,
    addClockRecord,
    getKnowledgeArticles,
    toggleArticleCollect,
    toggleArticleLike,
    getUserProfile,
    getOrderHistory,
    getFavorites,
    addFavoriteArticle,
  };
})();


