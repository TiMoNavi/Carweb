/* ==========================================================================
   YOLO-MOTOR SHARED BILINGUAL DATA STORE (PRD Single Source of Truth)
   - Market & Language Decoupled: Ghana market quotes in GHS remain consistent
     whether user views English (default) or Simplified Chinese.
   - Shared Locations: Read simultaneously by Footer & Contact Us / Map.
   ========================================================================== */

window.YOLO_DATA = {
  market: {
    code: "GH",
    currency: "GHS",
    name: { en: "Ghana Market (GHS)", zh: "加纳市场 (GHS)" }
  },

  i18n: {
    en: {
      brandTag: "GLOBAL AUTO EXPORT & GHANA SHOWROOM",
      navHome: "Home",
      navVehicles: "Vehicles",
      navAbout: "About Us",
      navAboutCompany: "Company Profile",
      navAboutTeam: "Leadership & Team",
      navAboutAwards: "Honors & Certifications",
      navAboutCsr: "Corporate Social Responsibility",
      navStories: "Feedback",
      navNews: "News",
      navContact: "Contact",
      ctaContactSales: "Contact Sales",
      ctaExploreVehicles: "Explore Vehicles",
      ctaInquireCar: "Enquire now",
      ctaViewDetails: "View details",
      ctaClearFilters: "Clear Filters",
      ctaGetDirections: "Get Directions",
      ctaCopyAddress: "Copy Address",
      priceQuote: "Contact for price",
      condNew: "New",
      condUsed: "Pre-Owned",
      fallbackNotice: "Note: Chinese translation is pending for this entry; showing published English version.",
      footerDesc: "New and pre-owned vehicles from China, with local advice and delivery in Ghana.",
      footerQuickLinks: "Navigation",
      footerAboutLinks: "Enterprise",
      footerShowroomTitle: "Accra showroom",
      footerPrivacy: "Privacy Policy",
      footerRights: "© 2026 YOLO-Motor International",
      modalTitleVehicle: "Vehicle enquiry",
      modalTitleGeneral: "Contact sales",
      formName: "Full Name",
      formPhone: "Phone Number",
      formEmail: "Email Address",
      formCountry: "Your Country / Region",
      formCity: "City (Optional)",
      formWhatsappSame: "Use phone number as WhatsApp",
      formWhatsapp: "WhatsApp Number (Optional)",
      formVehicle: "Interested Vehicle",
      formVehicleGeneral: "No model selected",
      formVisit: "I’d like to visit the showroom.",
      formMessage: "Your message (optional)",
      formConsent: "I agree that my contact details will be used to reply to this inquiry and arrange showroom viewing.",
      formPrivacyLink: "View Privacy Policy",
      formSubmit: "Submit Consultation",
      formSuccessTitle: "Thank you. Our team will contact you soon.",
      formSuccessDesc: "This preview saved the enquiry in this browser only. No details were sent to sales.",
      errRequired: "This field is required.",
      errPhone: "Please enter a valid phone number (6–15 digits).",
      errEmail: "Please enter a valid email address.",
      errConsent: "Please authorize contact before submitting."
    },
    zh: {
      brandTag: "海外汽车直供 · 加纳本地展厅",
      navHome: "首页",
      navVehicles: "车辆",
      navAbout: "关于我们",
      navAboutCompany: "公司简介",
      navAboutTeam: "团队介绍",
      navAboutAwards: "荣誉奖项",
      navAboutCsr: "企业社会责任",
      navStories: "用户反馈",
      navNews: "新闻",
      navContact: "联系我们",
      ctaContactSales: "联系销售",
      ctaExploreVehicles: "查看车辆",
      ctaInquireCar: "咨询这款车",
      ctaViewDetails: "查看详情",
      ctaClearFilters: "清除筛选",
      ctaGetDirections: "获取路线",
      ctaCopyAddress: "复制地址",
      priceQuote: "询价 / Contact for price",
      condNew: "新车",
      condUsed: "精选二手",
      fallbackNotice: "提示：该条目暂无中文译文，当前自动为您展示已发布的英文内容。",
      footerDesc: "从中国选车到加纳交付，YOLO-Motor 提供新车与精选二手车咨询、到店看车及本地交付服务。",
      footerQuickLinks: "主要栏目",
      footerAboutLinks: "关于企业",
      footerShowroomTitle: "阿克拉展厅",
      footerPrivacy: "隐私政策",
      footerRights: "© 2026 YOLO-Motor 海外汽车",
      modalTitleVehicle: "咨询这款车",
      modalTitleGeneral: "联系销售顾问",
      formName: "您的姓名 / 称呼",
      formPhone: "联系电话（含国际区号）",
      formEmail: "电子邮箱",
      formCountry: "所在国家或地区",
      formCity: "所在城市（选填）",
      formWhatsappSame: "WhatsApp 与上述联系电话相同",
      formWhatsapp: "WhatsApp 号码（选填）",
      formVehicle: "意向车型",
      formVehicleGeneral: "暂未确定车型",
      formVisit: "希望预约到店看车",
      formMessage: "留言（选填）",
      formConsent: "我同意将以上资料用于答复本次咨询及安排到店看车",
      formPrivacyLink: "《隐私政策》",
      formSubmit: "提交咨询",
      formSuccessTitle: "提交成功！我们的销售顾问将尽快与您联系。",
      formSuccessDesc: "当前为静态预览，咨询信息仅保存在本机浏览器，未发送给销售。",
      errRequired: "请填写此必填项",
      errPhone: "请输入有效的电话号码（6~15 位数字）",
      errEmail: "请输入格式正确的电子邮箱",
      errConsent: "提交前请勾选联系授权说明"
    }
  },

  /* Shared Locations (PRD 2 / 3.6 / 5.7 — Footer & Contact Us sync from here) */
  locations: [
    {
      id: "gh-accra",
      isPrimary: true,
      country: { en: "Ghana", zh: "加纳" },
      city: { en: "Accra · Spintex Road", zh: "阿克拉 · Spintex 展厅区" },
      name: { en: "Accra Flagship Showroom & Delivery Center", zh: "加纳阿克拉旗舰展厅与交付中心" },
      address: {
        en: "Plot 42, Spintex Road Industrial Corridor, Near Tema Motorway Link, Accra, Ghana",
        zh: "Plot 42, Spintex Road Industrial Corridor, Near Tema Motorway Link, Accra, Ghana（阿克拉主干道展厅）"
      },
      hours: { en: "Mon – Sat: 08:30 – 18:00 (GMT)", zh: "周一至周六 08:30 – 18:00（加纳时间 GMT）" },
      phone: "+233 30 293 5158",
      whatsapp: "233302935158",
      whatsappDisplay: "+233 30 293 5158",
      email: "ghana.sales@yolomotor.com",
      coords: { lat: 5.6358, lng: -0.1185 },
      osmBbox: "-0.155,5.605,-0.085,5.665",
      directionsUrl: "https://www.google.com/maps/search/?api=1&query=5.6358,-0.1185",
      image: "assets/media/atelier-hero-showroom.jpg"
    },
    {
      id: "gh-tema",
      isPrimary: false,
      country: { en: "Ghana", zh: "加纳" },
      city: { en: "Tema · Harbour Freezone", zh: "特马港 · 保税集散中心" },
      name: { en: "Tema Port Bonded Yard & PDI Hub", zh: "加纳特马港（Tema）清关与 PDI 整备中心" },
      address: {
        en: "Harbour Industrial Area, Off Aflao Road, Tema Port Gate 2, Greater Accra, Ghana",
        zh: "Harbour Industrial Area, Off Aflao Road, Tema Port Gate 2, Greater Accra, Ghana"
      },
      hours: { en: "Mon – Sat: 08:00 – 17:30 (GMT)", zh: "周一至周六 08:00 – 17:30（加纳时间 GMT）" },
      phone: "+233 50 177 2222",
      whatsapp: "233501772222",
      whatsappDisplay: "+233 50 177 2222",
      email: "tema.dispatch@yolomotor.com",
      coords: { lat: 5.6432, lng: -0.0068 },
      osmBbox: "-0.045,5.615,0.030,5.675",
      directionsUrl: "https://www.google.com/maps/search/?api=1&query=5.6432,-0.0068",
      image: "assets/media/atelier-hero-port.jpg"
    },
    {
      id: "cn-hq",
      isPrimary: false,
      country: { en: "China", zh: "中国" },
      city: { en: "Guangzhou / Nansha Port HQ", zh: "中国总部 · 广州南沙自贸港" },
      name: { en: "China Export Supply Chain Headquarters", zh: "中国汽车出口供应链与集采总部" },
      address: {
        en: "Tower B, Auto Export Plaza, Nansha Free Trade Zone, Guangzhou, China",
        zh: "中国广东省广州市南沙自贸区汽车出口产业大厦 B 座 16 层"
      },
      hours: { en: "Mon – Fri: 09:00 – 18:30 (GMT+8)", zh: "周一至周五 09:00 – 18:30（北京时间 GMT+8）" },
      phone: "+86 20 8920 6688",
      whatsapp: "8613800138899",
      whatsappDisplay: "+86 138 0013 8899",
      email: "global@yolomotor.com",
      coords: { lat: 22.7955, lng: 113.5382 },
      osmBbox: "113.49,22.76,113.58,22.83",
      directionsUrl: "https://www.google.com/maps/search/?api=1&query=22.7955,113.5382",
      image: "assets/media/atelier-hero-port.jpg"
    }
  ],

  /* Vehicles Catalog (PRD 3.2 / 5.2 / 5.3 / 6.2 — Market GHS pricing + Contact for price) */
  vehicles: [
    {
      id: "YM-GH-001",
      shortName: { en: "Toyota Prado 250", zh: "丰田 普拉多 250" },
      brand: "Toyota",
      category: "SUV",
      condition: "new",
      year: 2025,
      featured: true,
      publishedAt: "2026-12-12",
      priceGHS: 985000,
      isContactForPrice: false,
      priceNote: {
        en: "Tema Duty-Paid Reference · Includes PDI Inspection",
        zh: "加纳特马港完税参考价 · 含本地 PDI 检测整备"
      },
      name: {
        en: "Toyota Land Cruiser Prado 250 Urban 4WD",
        zh: "丰田 普拉多 Prado 250 城市越野旗舰版"
      },
      summary: {
        en: "Full-time 4WD built for Accra executive commuting and West African regional highways.",
        zh: "全时四驱硬派底盘，兼顾阿克拉商务接待与西非多路况长途穿越。"
      },
      specs: {
        mileage: "0 km",
        powertrain: { en: "2.4T Petrol Turbo", zh: "2.4T 涡轮增压汽油" },
        transmission: { en: "8-Speed Automatic", zh: "8AT 手自一体" },
        drivetrain: "4WD",
        color: { en: "Pearl White / Black", zh: "超白外漆 / 曜石黑内饰" },
        seats: 7,
        displacement: "2.4L"
      },
      highlights: {
        en: ["Tropicalized dual-zone A/C cooling system", "Multi-Terrain Select & Center Diff Lock", "Accra showroom ready for immediate viewing"],
        zh: ["热带强化双温区大功率空调系统", "多地形监测与中央差速锁", "阿克拉展厅现车，可预约到店实车品鉴"]
      },
      image: "assets/cars/YM-GH-001.webp",
      gallery: ["assets/cars/YM-GH-001-2.webp"]
    },
    {
      id: "YM-GH-002",
      shortName: { en: "Toyota Hilux GR-Sport", zh: "丰田 Hilux GR-Sport" },
      brand: "Toyota",
      category: "Pickup",
      condition: "new",
      year: 2026,
      featured: true,
      publishedAt: "2026-12-14",
      priceGHS: 690000,
      isContactForPrice: false,
      priceNote: {
        en: "Accra Showroom Reference · Fleet Discount Available",
        zh: "阿克拉展厅参考价 · 企业车队采购享专属议价"
      },
      name: {
        en: "Toyota Hilux GR-Sport 4.0L V6 Double Cab",
        zh: "丰田 海拉克斯 Hilux GR-Sport 宽体双排皮卡"
      },
      summary: {
        en: "Reinforced monotube suspension and high-clearance chassis trusted across Ghana mining & infrastructure.",
        zh: "GR 强化单筒减震与高离地间隙，深受加纳矿业、工程与农场主信赖。"
      },
      specs: {
        mileage: "0 km",
        powertrain: { en: "2.8T Diesel / 4.0L Petrol", zh: "2.8T 柴油 / 4.0L 汽油" },
        transmission: { en: "6-Speed Automatic", zh: "6AT 自动变速箱" },
        drivetrain: "4x4 Part-Time",
        color: { en: "Attitude Black", zh: "暗影黑 / GR 运动红缝线" },
        seats: 5,
        displacement: "2.8L"
      },
      highlights: {
        en: ["Heavy-duty bed liner & tow package", "360° Panoramic camera + bash plate", "Local spare parts support in Accra & Tema"],
        zh: ["原厂高强度货箱宝与拖车钩总成", "360° 全景影像及铝合金底盘护板", "阿克拉与特马均备常规保养耗材"]
      },
      image: "assets/cars/YM-GH-002.webp",
      gallery: ["assets/cars/YM-GH-002-2.webp"]
    },
    {
      id: "YM-GH-003",
      shortName: { en: "BYD Fangchengbao Ti3", zh: "比亚迪 方程豹 钛 3" },
      brand: "BYD",
      category: "SUV",
      condition: "new",
      year: 2025,
      featured: true,
      publishedAt: "2026-12-10",
      priceGHS: 468000,
      isContactForPrice: false,
      priceNote: {
        en: "Includes 7kW Home Wallbox Charger",
        zh: "含 7kW 家用交流充电桩及随车放电枪"
      },
      name: {
        en: "BYD Fangchengbao Ti3 Intelligent AWD SUV",
        zh: "比亚迪 方程豹 钛3 智能四驱潮酷 SUV"
      },
      summary: {
        en: "Smart electric AWD torque vectoring with V2L external power output for outdoor & backup home power.",
        zh: "智能电四驱扭矩控制，支持 6kW 对外放电（V2L），适配加纳户外及家庭应急供电。"
      },
      specs: {
        mileage: "0 km",
        powertrain: { en: "Dual-Motor Pure EV", zh: "双电机纯电四驱" },
        transmission: { en: "Single-Speed Direct", zh: "电动车单速变速箱" },
        drivetrain: "AWD",
        color: { en: "Titanium Silver", zh: "星月银 / 深空灰" },
        seats: 5,
        displacement: "EV 72kWh"
      },
      highlights: {
        en: ["6kW V2L external power supply socket", "Blade Battery high-temperature safety certified", "Smart voice cockpit in English"],
        zh: ["支持 6kW 对外交流放电，停电应急无忧", "刀片电池通过热带高温安全验证", "全英文智能车机界面"]
      },
      image: "assets/cars/YM-GH-003.webp",
      gallery: ["assets/cars/YM-GH-003-2.webp"]
    },
    {
      id: "YM-GH-004",
      shortName: { en: "Lexus LX 600 VIP", zh: "雷克萨斯 LX 600 VIP" },
      brand: "Lexus",
      category: "SUV",
      condition: "new",
      year: 2026,
      featured: true,
      publishedAt: "2026-12-09",
      priceGHS: null,
      isContactForPrice: true,
      priceNote: {
        en: "VIP Bespoke Order · Contact Sales for Diplomatic / Duty-Paid Quote",
        zh: "旗舰尊享定制 · 请联系顾问获取完税或外交免税报价"
      },
      name: {
        en: "Lexus LX 600 VIP 4-Seater Executive Flagship",
        zh: "雷克萨斯 LX 600 VIP 四座行政奢华旗舰"
      },
      summary: {
        en: "Twin-turbo V6 flagship luxury SUV tailored for corporate chairmen and diplomatic delegations in West Africa.",
        zh: "3.5T 双涡轮增压 V6 行政四座头等舱，专为西非企业领袖与外事接待打造。"
      },
      specs: {
        mileage: "0 km",
        powertrain: { en: "3.5L V6 Twin-Turbo", zh: "3.5T V6 双涡轮汽油" },
        transmission: { en: "10-Speed Automatic", zh: "10AT 手自一体" },
        drivetrain: "Full-Time 4WD",
        color: { en: "Sonic Quartz White", zh: "超音速石英白" },
        seats: 4,
        displacement: "3.5L"
      },
      highlights: {
        en: ["Rear Ottoman massage seats & entertainment screens", "Adaptive Variable Hydraulic Height Control", "Dedicated VIP private viewing in Accra"],
        zh: ["后排独立航空腿托按摩座椅及双屏娱乐系统", "AHC 主动悬架高度调节", "支持阿克拉展厅 VIP 专属私密预约看车"]
      },
      image: "assets/cars/YM-GH-004.webp",
      gallery: []
    },
    {
      id: "YM-GH-005",
      shortName: { en: "Li Auto L7 Ultra", zh: "理想 L7 Ultra" },
      brand: "Li Auto",
      category: "SUV",
      condition: "new",
      year: 2025,
      featured: true,
      publishedAt: "2026-12-07",
      priceGHS: 760000,
      isContactForPrice: false,
      priceNote: {
        en: "Extended-Range Hybrid · Zero Range Anxiety in Ghana",
        zh: "可油可电增程混动 · 在加纳长途出行零里程焦虑"
      },
      name: {
        en: "Li Auto L7 Ultra Extended-Range Luxury SUV",
        zh: "理想 L7 Ultra 旗舰增程五座智能 SUV"
      },
      summary: {
        en: "1,300+ km combined fuel & electric range—enjoy luxury EV silence in Accra and petrol freedom nationwide.",
        zh: "超 1300 公里综合续航，市区用电静谧平顺，跨城加油即走无惧充电基建限制。"
      },
      specs: {
        mileage: "0 km",
        powertrain: { en: "1.5T EREV Hybrid AWD", zh: "1.5T 增程式电动四驱" },
        transmission: { en: "E-Drive Automatic", zh: "双电机智能电驱" },
        drivetrain: "AWD",
        color: { en: "Obsidian Black", zh: "黑武士黑外 / 黑白双拼内饰" },
        seats: 5,
        displacement: "1.5T + 52.3kWh"
      },
      highlights: {
        en: ["Air suspension Magic Carpet Pro", "Built-in heating & cooling refrigerator", "No charging station dependency on Kumasi trips"],
        zh: ["双腔魔毯空气悬架", "车载冷暖双用冰箱及后排吸顶娱乐屏", "阿克拉往返库马西加油即走零焦虑"]
      },
      image: "assets/cars/YM-GH-005.webp",
      gallery: []
    },
    {
      id: "YM-GH-006",
      shortName: { en: "BYD Qin L DM-i", zh: "比亚迪 秦 L DM-i" },
      brand: "BYD",
      category: "Sedan",
      condition: "new",
      year: 2025,
      featured: true,
      publishedAt: "2026-12-05",
      priceGHS: 280000,
      isContactForPrice: false,
      priceNote: {
        en: "Ultra-Low 2.9L/100km Fuel Consumption · Ideal Executive Sedan",
        zh: "馈电油耗低至 2.9L/100km · 城市通勤与企业高管优选"
      },
      name: {
        en: "BYD Qin L DM-i 2,100km Super Hybrid Sedan",
        zh: "比亚迪 秦L DM-i 第五代超级混动轿车"
      },
      summary: {
        en: "2,100 km ultra-long range on a single tank and charge, slashing fuel costs in Accra traffic by over 60%.",
        zh: "满油满电综合续航达 2100 公里，大幅降低阿克拉拥堵路况日常燃油支出。"
      },
      specs: {
        mileage: "0 km",
        powertrain: { en: "1.5L DM-i Plug-in Hybrid", zh: "1.5L 插电式混合动力" },
        transmission: { en: "E-CVT", zh: "E-CVT 混动专用变速箱" },
        drivetrain: "FWD",
        color: { en: "Crystal White", zh: "冰珀白 / 山水灰内饰" },
        seats: 5,
        displacement: "1.5L"
      },
      highlights: {
        en: ["Fifth-gen DM-i thermal efficiency 46.06%", "Spacious 2,790mm wheelbase rear legroom", "GHS 280,000 transparent Ghana reference price"],
        zh: ["第五代 DM 技术发动机热效率 46.06%", "2790mm 越级轴距行政后排空间", "加纳市场透明参考价 GHS 280,000"]
      },
      image: "assets/cars/YM-GH-006.webp",
      gallery: []
    },
    {
      id: "YM-GH-007",
      shortName: { en: "Toyota Land Cruiser VX", zh: "丰田 兰德酷路泽 VX" },
      brand: "Toyota",
      category: "SUV",
      condition: "used",
      year: 2022,
      featured: false,
      publishedAt: "2026-12-02",
      priceGHS: 520000,
      isContactForPrice: false,
      priceNote: {
        en: "Certified Pre-Owned · Clean 128-Point Inspection Report",
        zh: "严选认证二手车 · 附 128 项车况检测通过报告"
      },
      name: {
        en: "Toyota Land Cruiser V8 VX Special Edition (Certified Used)",
        zh: "丰田 兰德酷路泽 VX 纪念版（严选认证二手）"
      },
      summary: {
        en: "Verified low-mileage import in stock at Accra yard, zero structural accident guarantee.",
        zh: "阿克拉展厅现车在库，实表低里程，承诺无重大事故、无水泡火烧。"
      },
      specs: {
        mileage: "34,600 km",
        powertrain: { en: "4.6L V8 Petrol", zh: "4.6L V8 自然吸气汽油" },
        transmission: { en: "6-Speed Automatic", zh: "6AT 手自一体" },
        drivetrain: "Full-Time 4WD",
        color: { en: "Pearl White", zh: "珍珠白" },
        seats: 7,
        displacement: "4.6L"
      },
      highlights: {
        en: ["Physical vehicle ready in Accra for test inspection", "Complete customs clearance documents ready", "Bring your mechanic for on-site verification"],
        zh: ["阿克拉车场实车在库，随时可预约验车", "加纳海关关单与清关手续齐全", "支持客户携第三方技师现场复检"]
      },
      image: "assets/cars/YM-GH-007.webp",
      gallery: ["assets/cars/YM-GH-007-2.webp"]
    },
    {
      id: "YM-GH-008",
      shortName: { en: "Hyundai Elantra GLX", zh: "现代 伊兰特 GLX" },
      brand: "Hyundai",
      category: "Sedan",
      condition: "used",
      year: 2024,
      featured: false,
      publishedAt: "2026-11-28",
      priceGHS: 235000,
      isContactForPrice: false,
      priceNote: {
        en: "Near-New Condition · Accra Ready Delivery",
        zh: "准新车况 · 阿克拉现车即提"
      },
      name: {
        en: "Hyundai Elantra GLX 1.5L Comfort Edition",
        zh: "现代 伊兰特 Elantra GLX 1.5L 智享版（准新）"
      },
      summary: {
        en: "Low-mileage near-new family and ride-hailing favorite with proven reliability and easy maintenance.",
        zh: "准新低里程高性价比家轿，维保便捷配件充足，非常适合城市代步。"
      },
      specs: {
        mileage: "11,200 km",
        powertrain: { en: "1.5L MPI Petrol", zh: "1.5L 自然吸气汽油" },
        transmission: { en: "CVT Automatic", zh: "CVT 无级变速" },
        drivetrain: "FWD",
        color: { en: "Polar White", zh: "极地白 / 黑内饰" },
        seats: 5,
        displacement: "1.5L"
      },
      highlights: {
        en: ["11,200 km verified odometer", "Apple CarPlay & Android Auto", "Economical daily upkeep across Ghana"],
        zh: ["1.12 万公里实表准新车", "支持无线 CarPlay 与倒车影像", "加纳本地配件普及率极高"]
      },
      image: "assets/cars/YM-GH-008.webp",
      gallery: []
    },
    {
      id: "YM-GH-009",
      shortName: { en: "HOWO TX 8×4", zh: "中国重汽 豪沃 TX 8×4" },
      brand: "SINOTRUK",
      category: "Commercial",
      condition: "new",
      year: 2025,
      featured: false,
      publishedAt: "2026-11-25",
      priceGHS: null,
      isContactForPrice: true,
      priceNote: {
        en: "B2B Project Fleet Pricing · Custom Dump Box Specs",
        zh: "工程大客户集采询价 · 支持上装货箱厚度定制"
      },
      name: {
        en: "SINOTRUK HOWO TX 8x4 Heavy-Duty Tipper Truck",
        zh: "中国重汽 HOWO 豪沃 TX 8x4 重型工程自卸车"
      },
      summary: {
        en: "Engineered for West African quarry, road construction, and heavy mining logistics.",
        zh: "专为西非矿山剥离、公路基建与重载砂石运输强化设计。"
      },
      specs: {
        mileage: "0 km",
        powertrain: { en: "380HP Euro-III/IV Diesel", zh: "380马力大扭矩柴油机" },
        transmission: { en: "HW19710 10-Speed Manual", zh: "10 挡重载手动变速箱" },
        drivetrain: "8x4",
        color: { en: "Engineering Yellow", zh: "工程黄" },
        seats: 2,
        displacement: "9.7L"
      },
      highlights: {
        en: ["Reinforced U-shape 8+6mm wear-resistant dump body", "Oil-bath desert air filter system", "Bulk shipping via Ro-Ro to Tema Harbour"],
        zh: ["前顶举升加厚耐磨矿用货箱", "油浴式防尘空滤适应多尘工况", "支持滚装船整批直发特马港"]
      },
      image: "assets/cars/YM-GH-009.webp",
      gallery: ["assets/cars/YM-GH-009-2.webp"]
    }
  ],

  /* Customer Delivery Stories (PRD 3.4 / 5.5 — Admin published, public approved photos) */
  stories: [
    {
      id: "ST-01",
      customer: { en: "Mr. Kwame Mensah", zh: "Kwame Mensah 先生" },
      location: { en: "East Legon, Accra · Ghana", zh: "加纳 · 阿克拉 East Legon" },
      vehicleId: "YM-GH-001",
      vehicleName: { en: "Toyota Land Cruiser Prado 250", zh: "丰田 普拉多 Prado 250" },
      deliveredDate: "2026-11-28",
      image: "assets/media/cinema-smart-suv.jpg",
      title: {
        en: "From Online GHS Quote to Tema Clearance in 19 Days",
        zh: "从官网查看 GHS 报价到阿克拉展厅提车仅用 19 天"
      },
      excerpt: {
        en: "Seeing transparent Ghana Cedi reference pricing online gave me confidence. The sales advisor invited me to the Spintex showroom, verified every customs sheet, and handed over the keys smoothly.",
        zh: "官网上直接标注了清晰的加纳塞地参考价，提交咨询当天销售就通过 WhatsApp 邀约我到 Spintex 展厅看现车，清关单据一目了然，线下交付非常踏实。"
      },
      comments: [
        {
          author: "Daniel Osei",
          date: "2026-12-03",
          content: {
            en: "Congrats Mr. Mensah! Did the Prado come with tropicalized A/C spec?",
            zh: "恭喜提车！请问这台普拉多是热带强化空调版本吗？"
          },
          reply: {
            en: "Official Reply: Yes! Every Prado dispatched to our Accra showroom features tropicalized cooling and full PDI inspection.",
            zh: "官方回复：是的，发往加纳展厅的普拉多均配备热带大功率空调系统并完成本地 PDI 整备。"
          }
        }
      ]
    },
    {
      id: "ST-02",
      customer: { en: "Golden Coast Logistics Ltd.", zh: "黄金海岸工程物流公司" },
      location: { en: "Kumasi & Takoradi · Ghana", zh: "加纳 · 库马西 & 塔科拉迪" },
      vehicleId: "YM-GH-002",
      vehicleName: { en: "6× Toyota Hilux Double Cab Fleet", zh: "6 台丰田 Hilux 双排皮卡车队" },
      deliveredDate: "2026-11-15",
      image: "assets/media/atelier-hero-port.jpg",
      title: {
        en: "Reliable 4x4 Pickup Fleet for Ashanti Regional Field Engineers",
        zh: "6 台四驱皮卡集中交付，护航阿散蒂大区工程巡检"
      },
      excerpt: {
        en: "We inquired for SUVs first and later added 6 Hilux pickups under the same corporate profile. Having one dedicated advisor coordinate PDI at Tema Port saved weeks.",
        zh: "我们先在网站咨询了高管通勤 SUV，随后在同一客户专员跟进下增订了 6 台工程皮卡。特马港一站式整备验车为我们节省了数周周期。"
      },
      comments: []
    },
    {
      id: "ST-03",
      customer: { en: "Mrs. Abena Boateng", zh: "Abena Boateng 女士" },
      location: { en: "Airport Residential, Accra", zh: "加纳 · 阿克拉机场住宅区" },
      vehicleId: "YM-GH-006",
      vehicleName: { en: "BYD Qin L DM-i Hybrid", zh: "比亚迪 秦L DM-i 超级混动" },
      deliveredDate: "2026-12-06",
      image: "assets/media/cinema-coastal-gt.jpg",
      title: {
        en: "Cutting Daily Accra Commute Fuel Costs by Two-Thirds",
        zh: "超级混动无惧断电与拥堵，日常通勤油费下降超六成"
      },
      excerpt: {
        en: "I hesitated about pure EVs due to power stability, so the advisor recommended the DM-i plug-in hybrid during my showroom visit. One tank lasts me nearly a month!",
        zh: "起初担心纯电车充电不便，到店试乘后销售顾问推荐了可油可电的 DM-i 混动版，现在一箱油在阿克拉市区能跑将近一个月！"
      },
      comments: []
    }
  ],

  /* News Articles (PRD 3.5 / 5.6 — Draft/Published managed, language fallback example on NW-04) */
  news: [
    {
      id: "NW-01",
      category: { en: "New Arrival", zh: "新车到店" },
      date: "2026-12-13",
      featured: true,
      enOnlyFallbackDemo: false,
      image: "assets/media/atelier-hero-port.jpg",
      title: {
        en: "December Ro-Ro Vessel Arrives at Tema Port with 48 New SUVs & Pickups",
        zh: "12 月滚装船顺利靠泊加纳特马港，48 台全新 SUV 与皮卡完成清关入库"
      },
      summary: {
        en: "Fresh batch of 2025 Prado 250, Hilux GR-Sport, and BYD DM-i hybrids have completed PDI inspection and are open for Accra showroom booking.",
        zh: "本批次涵盖 2025 款普拉多、海拉克斯 GR-Sport 及比亚迪超级混动系列，已完成本地 PDI 检测并开放阿克拉展厅预约看车。"
      }
    },
    {
      id: "NW-02",
      category: { en: "Showroom Update", zh: "企业动态" },
      date: "2026-12-08",
      featured: true,
      enOnlyFallbackDemo: false,
      image: "assets/media/atelier-hero-showroom.jpg",
      title: {
        en: "Accra Spintex Flagship Showroom Upgrades Customer Lounge & Service Bay",
        zh: "阿克拉 Spintex 旗舰展厅全新升级客户洽谈区与本地检测工位"
      },
      summary: {
        en: "Visitors can now inspect vehicles, review customs paperwork, and consult spare parts maintenance plans in one stop.",
        zh: "到店客户可一站式完成实车品鉴、海关完税单据核验及售后保养配件方案咨询。"
      }
    },
    {
      id: "NW-03",
      category: { en: "Partnership", zh: "合作消息" },
      date: "2026-11-29",
      featured: true,
      enOnlyFallbackDemo: false,
      image: "assets/media/banner-pickup-canyon.jpg",
      title: {
        en: "YOLO-Motor Signs Direct Fleet Supply Agreement with 3 West African Mining Groups",
        zh: "YOLO-Motor 与西非三大矿业及基建集团签署年度车队直供合作协议"
      },
      summary: {
        en: "Delivering customized 4x4 pickups and heavy-duty tipper trucks with dedicated port dispatch.",
        zh: "提供定制化四驱工程皮卡与重型自卸车直采、海运及加纳本地交付保障。"
      }
    },
    {
      id: "NW-04",
      category: { en: "Market Insight", zh: "市场动态" },
      date: "2026-11-20",
      featured: false,
      /* Demonstrates PRD 6.1: Missing target translation gracefully falls back to English with language badge */
      enOnlyFallbackDemo: true,
      image: "assets/media/cinema-smart-cabin.jpg",
      title: {
        en: "2027 Ghana Import Duty & Hybrid Vehicle Clearance Guide for Corporate Buyers",
        zh: ""
      },
      summary: {
        en: "A practical breakdown of Tema Harbour clearance timelines, VIN verification, and why Extended-Range & Plug-in Hybrids lead West Africa's transition.",
        zh: ""
      }
    }
  ]
};
