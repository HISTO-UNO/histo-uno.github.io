import React, { useEffect, useMemo, useState } from 'react'
import './App.css'
import redSourceContent from './redDossierContent.json'
import redCardMetadataRaw from './redCardMetadata.json'
const redCardMetadata = redCardMetadataRaw.map((item) => ({ ...item, image: item.image?.startsWith('/') ? `${import.meta.env.BASE_URL}${item.image.slice(1)}` : item.image }))
import colorDossierContent from './colorDossierContent.json'
import colorImageAssetsRaw from './colorImageAssets.json'

const colorImageAssets = Object.fromEntries(Object.entries(colorImageAssetsRaw).map(([code, photos]) => [code, (photos || []).map((photo) => ({ ...photo, src: photo.src?.startsWith('/') ? `${import.meta.env.BASE_URL}${photo.src.slice(1)}` : photo.src }))]))
import myImageAssets from './myImageAssets.js'
import { awardPlayerPoints, cloudEnabled, createPlayerAccount, fetchLeaderboard, fetchSiteStatistics, getInitialAccount, getLocalModeNote, loginPlayerAccount, recordNewAccountRegistration, restoreAccount, signOutPlayer } from './accountStore.js'

const RESEARCH_TITLE =
  'Xây dựng và sử dụng “Hồ sơ di sản lịch sử - văn hóa Quảng Ngãi” dạng thẻ bài QR UNO phục vụ giáo dục và lan tỏa giá trị trong thời kì chuyển đổi số'

const heroSlides = [
  {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Sa_Hu%E1%BB%B3nh_-_Qu%E1%BA%A3ng_Ng%C3%A3i.jpg/1280px-Sa_Hu%E1%BB%B3nh_-_Qu%E1%BA%A3ng_Ng%C3%A3i.jpg',
    alt: 'Di sản duyên hải Sa Huỳnh, Quảng Ngãi',
    caption: 'SA HUỲNH · DUYÊN HẢI QUẢNG NGÃI',
  },
  {
    image:
      'https://bcp.cdnchinhphu.vn/thumb_w/777/334894974524682240/2026/2/26/image-17720747339231842247012.jpg',
    alt: 'Chân dung và tư liệu về Thủ tướng Phạm Văn Đồng',
    caption: 'PHẠM VĂN ĐỒNG · NHÀ LÃNH ĐẠO QUÊ QUẢNG NGÃI',
  },
  {
    image:
      'https://mediabqn.mediatech.vn/upload/image/202508/medium/954a34868933696571b6df28784cc76e.webp',
    alt: 'Một góc vùng biển Vạn Tường nhìn từ biển',
    caption: 'VẠN TƯỜNG · DẤU ẤN LỊCH SỬ',
  },
  {
    image:
      'https://thanhnien.mediacdn.vn/uploaded/minhnguyet/2017_10_16/cumet_FCST.jpg?width=500',
    alt: 'Chân dung Anh hùng A Mét, Đinh Môn',
    caption: 'ĐINH MÔN · ANH HÙNG A MÉT',
  },
  {
    image:
      'https://thinhvuongvietnam.com/Content/UploadFiles/EditorFiles/images/2022/Quy4/le-mung-lua-moi13112022070307.jpg',
    alt: 'Nghi lễ mừng lúa mới của đồng bào Tây Nguyên',
    caption: 'LỄ MỪNG LÚA MỚI · VĂN HÓA XƠ ĐĂNG',
  },
  {
    image:
      'https://mediabqn.mediatech.vn/upload/image/202602/medium/33d9b5b83efb3b540ebac5855d9ab596.webp',
    alt: 'Tư liệu về cuộc đời hoạt động cách mạng của Phạm Văn Đồng',
    caption: 'TƯ LIỆU LỊCH SỬ · PHẠM VĂN ĐỒNG',
  },
  {
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Nh%C3%A0_th%E1%BB%9D_g%E1%BB%97_Kon_Tum.jpg?width=1280',
    alt: 'Công trình kiến trúc di sản tại địa bàn Kon Tum trước sáp nhập',
    caption: 'DI SẢN KIẾN TRÚC · TÂY NGUYÊN',
  },
  {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Nh%C3%A0_r%C3%B4ng_Kon_Klor_Kon_Tum.png/1280px-Nh%C3%A0_r%C3%B4ng_Kon_Klor_Kon_Tum.png',
    alt: 'Không gian văn hóa nhà rông Kon Klor',
    caption: 'NHÀ RÔNG KON KLOR · VĂN HÓA CỘNG ĐỒNG',
  },
  {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Pottery_vase_Sa_Huynh_Culture.JPG/960px-Pottery_vase_Sa_Huynh_Culture.JPG',
    alt: 'Hiện vật gốm văn hóa Sa Huỳnh',
    caption: 'HIỆN VẬT KHẢO CỔ · SA HUỲNH',
  },
  ...Object.entries(colorImageAssets).flatMap(([code, photos]) => (photos || []).slice(0, 1).map((photo) => ({
    image: photo.src,
    alt: photo.caption || `Tư liệu hình ảnh ${code}`,
    caption: `${code} · ${photo.caption || 'Tư liệu từ PDF'}`.toUpperCase(),
  }))),
]


const GLOSSARY_TERMS = {
  'Quản cơ':
    'Quản cơ là một chức võ quan thời nhà Nguyễn (còn gọi là Cai cơ), đứng đầu một đơn vị quân đội gọi là cơ.',
  'Bố chánh':
    'Bố chánh là cách gọi tắt của Bố chính sứ, chức quan đứng đầu ty Bố chính ở cấp tỉnh thời phong kiến.',
  'khích biến lương dân':
    'khích biến lương dân là một thuật ngữ pháp lý và lịch sử thời phong kiến, mang nghĩa là xúi giục, kích động người dân lương thiện nổi dậy hoặc gây rối loạn. Đây là một tội danh rất nặng mà triều đình nhà Nguyễn và chính quyền thực dân Pháp thường dùng để kết án các sĩ phu, thủ lĩnh yêu nước trong các phong trào đấu tranh.',
  'Việt Nam Quang phục Hội':
    'Việt Nam Quang phục Hội là tổ chức cách mạng chống thực dân Pháp do Phan Bội Châu cùng các đồng chí sáng lập năm 1912 tại Quảng Châu (Trung Quốc), chuyển hóa từ Duy Tân Hội.',
  'Bến Tam Thương':
    'Bến Tam Thương là một bến đò lịch sử và địa danh gắn liền với ký ức văn hóa trên dòng sông Trà Khúc tại Quảng Ngãi, đối diện vùng núi Thiên Ấn.',
  'Lưu huyết': 'Lưu huyết nghĩa là đổ máu; trong ngữ cảnh lịch sử, tên gọi chỉ cuộc đấu tranh có nhiều người hy sinh hoặc bị thương.',
  'Chi bộ Binh': 'Chi bộ Đảng hoạt động bí mật trong lực lượng tù chính trị tại Nhà ngục Kon Tum, thành lập năm 1930.',
  'Lao Trong': 'Khu nhà giam bên trong Nhà ngục Kon Tum, được xây dựng kiên cố để giam giữ tù nhân chính trị.',
  'Lao Ngoài': 'Khu giam giữ tù chính trị ở bên ngoài khu lao chính của Nhà ngục Kon Tum; còn được tư liệu gọi là Lao sắt hoặc Lao kẽm.',
  'xà lim': 'Buồng giam nhỏ, kín, thường dùng để biệt giam một người hoặc một số ít tù nhân.',
  'khổ sai': 'Hình thức lao động cưỡng bức nặng nhọc mà người bị giam giữ phải thực hiện.',
  'táng thức': 'Cách thức và nghi lễ mai táng người đã mất trong một cộng đồng hoặc thời kỳ lịch sử.',
  'mộ chum': 'Kiểu mộ táng dùng chum gốm lớn để đặt di cốt hoặc hài cốt, phổ biến trong Văn hóa Sa Huỳnh.',
  'di chỉ': 'Địa điểm còn lưu lại dấu tích hoạt động cư trú, sinh sống hoặc sản xuất của con người trong quá khứ.',
  'đồ tùy táng': 'Đồ vật được đặt cùng người chết trong mộ theo phong tục mai táng.',
  'cồn cát': 'Dải hoặc gò cát được gió và nước bồi tụ, thường gặp ở vùng ven biển.',
  'khuyên tai hai đầu thú': 'Loại đồ trang sức cổ có hai đầu tạo hình đầu thú, thường được làm từ đá hoặc thủy tinh.',
}

const redCardItems = redCardMetadata.map((item) => ({
  ...item,
  quotes: [],
  sections: [],
  questions: [],
}))



const PDF_IMAGE_CAPTIONS = {
  'NV-01': ['Trường làng Phú Nhơn 1920-1929'],
  'NV-02': [
    'Lăng và đền Trương Định. Nguồn: Wikipedia / Lăng Trương Định',
    'Hình ảnh Đại úy Pháp Barbé',
    'Khu tưởng niệm tại Gò Công.',
  ],
  'NV-09': ['Huân chương sao vàng', 'Huân chương Hồ Chí Minh', 'Huân chương Độc lập hạng Ba'],
}

function prepareIntroParagraphs(code, paragraphs = []) {
  const cleaned = paragraphs.filter((paragraph) => !/được in đậm.*wikipedia|dẫn vào wikipedia/i.test(paragraph))
  if (code === 'NV-01') {
    const firstPoemLine = cleaned.findIndex((paragraph) => paragraph.startsWith('"Nay là chim trong lồng'))
    if (firstPoemLine >= 0 && cleaned.length >= firstPoemLine + 4) {
      cleaned.splice(firstPoemLine, 4, cleaned.slice(firstPoemLine, firstPoemLine + 4).join('\n'))
    }
  }
  if (code === 'NV-06' && cleaned.length >= 2 && cleaned[0].includes('"Thân dù thịt nát xương tan')) {
    cleaned.splice(0, 2, `${cleaned[0]}\n${cleaned[1]}`)
  }
  return cleaned
}

function isQuoteParagraph(code, index, paragraph) {
  const text = String(paragraph || '').trim()
  if (code === 'NV-01' && index >= 2 && index <= 5) return true
  if (code === 'NV-06' && index <= 1) return true
  return /[“”"]/.test(text) && !/^\*+/.test(text)
}

function isPdfImageCaption(code, paragraph) {
  return (PDF_IMAGE_CAPTIONS[code] || []).some((caption) => paragraph.trim() === caption || (code === 'NV-01' && paragraph.trim().startsWith('Trường làng Phú Nhơn 1920-1929')))
}

function PdfImagePlaceholder({ caption, onOpenTerm }) {
  return (
    <figure className="red-image-placeholder">
      <div className="red-image-placeholder-frame">
        <span>VỊ TRÍ ẢNH TƯ LIỆU</span>
        <small>Chờ tải ảnh gốc</small>
      </div>
      <figcaption>{renderRichText(caption, onOpenTerm)}</figcaption>
    </figure>
  )
}

// Đồng bộ nội dung 11 hồ sơ màu đỏ theo PDF nguồn đã duyệt.
// Giữ nguyên image/imageStatus và các thông tin nhận diện của website hiện tại.
redCardItems.forEach((item) => {
  const source = redSourceContent[item.code]
  if (!source) return

  item.intro = prepareIntroParagraphs(item.code, source.intro || [])
  item.sections = (source.sections || []).map((section) => ({
    number: section.number,
    title: section.title,
    subtitle: `MỤC ${section.number}`,
    groups: [{ heading: '', paragraphs: section.paragraphs || [] }],
  }))
  item.questions = [1, 2, 3].map((level) => {
    const question = source.questions?.[String(level)]
    return question
      ? { ...question, points: 10, locked: false }
      : { level, question: '', answer: '', points: 0, locked: true }
  })
  item.quotes = []
  item.role = item.kind === 'SK' ? 'SỰ KIỆN LỊCH SỬ' : 'NHÂN VẬT LỊCH SỬ'
  item.badge = item.kind === 'SK' ? 'SỰ KIỆN LỊCH SỬ · HỒ SƠ MÀU ĐỎ' : 'NHÂN VẬT LỊCH SỬ · HỒ SƠ MÀU ĐỎ'
})


// Nội dung ba bộ màu được dựng trực tiếp từ ba PDF mới nhất.
// Chỉ hiển thị mục có văn bản và thử thách có đủ cả câu hỏi lẫn đáp án.
const colorDossierItems = Object.values(colorDossierContent).flat().map((item) => {
  const images = [...(myImageAssets[item.code] || []), ...(colorImageAssets[item.code] || [])].map(photo => ({
    ...photo,
    caption: photo.caption === 'Tư liệu hình ảnh trích từ PDF xanh dương' || photo.caption === 'Tư liệu hình ảnh trích từ PDF xanh lá' || photo.caption === 'Tư liệu hình ảnh trích từ PDF màu tím'
      ? `${item.name} · Tư liệu hình ảnh trong hồ sơ`
      : photo.caption,
  }))
  const intro = (item.intro || []).filter((line) => String(line || '').trim())
  return {
  ...item,
  images,
  image: images[0]?.src || '',
  // Preserve the opening quotation from each source PDF and display it in the same typographic treatment as the red set.
  quotes: intro.filter((line) => /[“”"]/.test(String(line))),
  intro,
  sections: (item.sections || [])
    .map((section) => ({
      number: section.number,
      title: section.title,
      subtitle: `MỤC ${section.number}`,
      groups: [{
        heading: '',
        paragraphs: (section.paragraphs || []).filter((paragraph) => String(paragraph || '').trim()),
      }],
    }))
    .filter((section) => section.groups.some((group) => group.paragraphs.length > 0)),
  // Luôn giữ đúng vị trí thử thách 1/2/3 để QR không bị lệch cấp độ
  // khi PDF chỉ có một hoặc hai câu hỏi đã hoàn chỉnh.
  questions: [1, 2, 3].map((level) => {
    const question = (item.questions || []).find((entry) => Number(entry.level) === level)
    return question && String(question.question || '').trim() && String(question.answer || '').trim()
      ? { ...question, level, points: 10, locked: false }
      : { level, question: '', answer: '', locked: true }
  }),
  }
})

const extraPreviewPanels = [
  {
    number: '01',
    kicker: 'THẺ MÀU ĐỎ · NV-01',
    title: 'Lê Trung Đình',
    description:
      'Chánh tướng Nghĩa hội Cần Vương Quảng Ngãi (1885), quê làng Nhơn Phú, Sơn Tịnh.',
    image: '/images/red/nv01.png',
    isAI: true,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-01',
  },
  {
    number: '02',
    kicker: 'THẺ MÀU ĐỎ · NV-02',
    title: 'Trương Định',
    description:
      'Bình Tây Đại nguyên soái, quê gốc làng Tư Cung (xã Tịnh Khê, Quảng Ngãi).',
    image: '/images/red/nv02.png',
    isAI: true,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-02',
  },
  {
    number: '03',
    kicker: 'THẺ MÀU ĐỎ · NV-03',
    title: 'Nguyễn Tự Tân',
    description:
      'Phó tướng Nghĩa hội Cần Vương, xây dựng căn cứ Tuyền Tung và đánh chiếm thành Quảng Ngãi.',
    image: '/images/red/nv03.png',
    isAI: true,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-03',
  },
  {
    number: '04',
    kicker: 'THẺ MÀU ĐỎ · NV-04',
    title: 'Lê Khiết',
    description: 'Thủ lĩnh cuộc biểu tình xin xâu chống thuế năm 1908 tại Quảng Ngãi.',
    image: '/images/red/nv04.png',
    isAI: false,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-04',
  },
  {
    number: '05',
    kicker: 'THẺ MÀU ĐỎ · NV-05',
    title: 'Trần Kỳ Phong',
    description:
      'Sĩ phu tiêu biểu phong trào Duy Tân và chống sưu thuế 1908, quê Bình Sơn.',
    image: '/images/red/nv05.png',
    isAI: false,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-05',
  },
  {
    number: '06',
    kicker: 'THẺ MÀU ĐỎ · NV-06',
    title: 'Nguyễn Nghiêm',
    description:
      'Bí thư Tỉnh ủy chính thức đầu tiên của Đảng bộ tỉnh Quảng Ngãi (6/1930).',
    image: '/images/red/nv06.png',
    isAI: false,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-06',
  },
  {
    number: '07',
    kicker: 'THẺ MÀU ĐỎ · NV-07',
    title: 'Nguyễn Bá Loan',
    description:
      'Lãnh tụ phong trào Duy Tân và chống sưu thuế 1908, quê Mộ Đức.',
    image: '/images/red/nv07.png',
    isAI: true,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-07',
  },
  {
    number: '08',
    kicker: 'THẺ MÀU ĐỎ · NV-08',
    title: 'Nguyễn Tấn Kỳ',
    description:
      'Thủ lĩnh Nghĩa hội Cần Vương, gắn với căn cứ Tuyền Tung và chùa Phước Sơn.',
    image: '/images/red/nv08.png',
    isAI: true,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-08',
  },
  {
    number: '09',
    kicker: 'THẺ MÀU ĐỎ · NV-09',
    title: 'Trương Quang Giao',
    description:
      'Lãnh đạo Khởi nghĩa Ba Tơ, Tháng Tám 1945 và công tác tại Liên khu 5 / Trung ương.',
    image: '/images/red/nv09.png',
    isAI: false,
    tag: 'Ngọn Lửa Cần Vương & Duy Tân',
    targetCode: 'NV-09',
  },
]

const colorGroups = [
  {
    color: 'ĐỎ',
    title: 'MÀU ĐỎ – "Ngọn Lửa Cần Vương & Duy Tân"',
    description:
      'Khởi nghĩa Cần Vương, Duy Tân, chống sưu thuế 1908 & tiên phong cách mạng.',
    className: 'red',
  },
  {
    color: 'TÍM',
    title: 'MÀU TÍM – "Khởi Nghĩa Ba Tơ & Đại ngàn Bắc Tây Nguyên"',
    description: 'Khởi nghĩa Ba Tơ, Bắc Tây Nguyên và văn hóa đại ngàn.',
    className: 'purple',
  },
  {
    color: 'XANH LÁ',
    title: 'MÀU XANH LÁ – "Cao Trào Đồng Khởi & Mùa Xuân Giải Phóng"',
    description: 'Phạm Văn Đồng, Đồng khởi và mùa Xuân giải phóng.',
    className: 'green',
  },
  {
    color: 'XANH DƯƠNG',
    title: 'MÀU XANH DƯƠNG – "Dấu Ấn Di Tích & Văn Hóa Bản Địa"',
    description:
      'Di tích khảo cổ, Hoàng Sa, lễ hội và di sản văn hóa bản địa.',
    className: 'blue',
  },
]


function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]/g, '')
}

function playTone(isCorrect) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.type = isCorrect ? 'triangle' : 'sawtooth'
    const now = context.currentTime
    if (isCorrect) {
      oscillator.frequency.setValueAtTime(660, now)
      oscillator.frequency.setValueAtTime(880, now + 0.1)
      oscillator.frequency.setValueAtTime(1100, now + 0.2)
    } else {
      oscillator.frequency.setValueAtTime(210, now)
      oscillator.frequency.setValueAtTime(145, now + 0.14)
    }
    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isCorrect ? 0.36 : 0.3))
    oscillator.start(now)
    oscillator.stop(now + (isCorrect ? 0.37 : 0.31))
    oscillator.onended = () => context.close()
  } catch {
    // Bỏ qua nếu trình duyệt chặn âm thanh
  }
}

function createMapUrl(placeText) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeText)}`
}

const HISTORICAL_PEOPLE = [
  'Lê Trung Đình', 'Trương Định', 'Nguyễn Tự Tân', 'Nguyễn Tấn Kỳ',
  'Nguyễn Thân', 'Đinh Hội', 'Nguyễn Thông', 'Hàm Nghi', 'Nguyễn Tuyên',
  'Nguyễn Vỹ', 'Nguyễn Bá Nghi', 'Nguyễn Bá Loan', 'Lê Khiết',
  'Lê Tựu Khiết', 'Lê Trung Lượng', 'Nguyễn Thụy', 'Trần Kỳ Phong',
  'Trần Du', 'Phan Bội Châu', 'Phan Châu Trinh', 'Nguyễn Nghiêm',
  'Trương Quang Giao', 'Trương Quang Viên', 'Trương Cầm', 'Hoàng Tạo',
  'Nguyễn Tri Phương', 'Phan Văn Bình', 'Nguyễn Duy Hiệu', 'Nguyễn Thông',
  'Nguyễn Tự Tân', 'Nguyễn Tấn Kỳ', 'Nguyễn Thân', 'Đề đốc Đinh Hội',
  'Huỳnh Công Tấn', 'Huỳnh Thúc Kháng', 'Công sứ Daudet', 'Tuần phủ Ưng Định',
  'Trương Công Định', 'Ưng Định', 'Daudet', 'Lê Văn Diễn', 'Cử Thụy', 'Tú Phong', 'Bố Khiết', 'Lê Tựu Khiết',
]

const HISTORICAL_PLACES = [
  ['Trường THPT Chuyên Lê Khiết', 'Trường THPT Chuyên Lê Khiết, Quảng Ngãi'],
  ['Nhà lưu niệm Trương Quang Giao', 'Nhà lưu niệm Trương Quang Giao, Tịnh Khê, Quảng Ngãi'],
  ['Nhà lao Buôn Ma Thuột', 'Nhà lao Buôn Ma Thuột, Đắk Lắk'],
  ['Trường làng Phú Nhơn', 'Trường làng Phú Nhơn, Quảng Ngãi'],
  ['làng An Ba', 'Làng An Ba, Hành Thịnh, Quảng Ngãi'],
  ['xã Đình Cương', 'Xã Đình Cương, Quảng Ngãi'],
  ['xã Hành Thịnh', 'Xã Hành Thịnh, Quảng Ngãi'],
  ['xã Vạn Tường', 'Xã Vạn Tường, Quảng Ngãi'],
  ['xã Nguyễn Nghiêm', 'Xã Nguyễn Nghiêm, Quảng Ngãi'],
  ['xã Đức Nhuận', 'Xã Đức Nhuận, Mộ Đức, Quảng Ngãi'],
  ['thôn Phước Thọ', 'Thôn Phước Thọ, Vạn Tường, Quảng Ngãi'],
  ['Phước Thọ', 'Phước Thọ, Vạn Tường, Quảng Ngãi'],
  ['làng Trung Sơn', 'Làng Trung Sơn, Bình Sơn, Quảng Ngãi'],
  ['Lệ Thủy', 'Lệ Thủy, Bình Sơn, Quảng Ngãi'],
  ['Hành Thịnh', 'Hành Thịnh, Quảng Ngãi'],
  ['An Ba', 'An Ba, Quảng Ngãi'],
  ['Phú Nhơn', 'Phú Nhơn, Quảng Ngãi'],
  ['Phước Bình', 'Phước Bình, Bình Khương, Bình Sơn, Quảng Ngãi'],
  ['Tình Phú', 'Tình Phú, Nghĩa Hành, Quảng Ngãi'],
  ['Tình Phú Nam', 'Tình Phú Nam, Phước Giang, Quảng Ngãi'],
  ['Làng Tình Phú', 'Làng Tình Phú, Nghĩa Hành, Quảng Ngãi'],
  ['làng Lạc Phố', 'Làng Lạc Phố, Đức Nhuận, Mộ Đức, Quảng Ngãi'],
  ['Cửa Đại', 'Cửa Đại, Hội An, Quảng Nam'],
  ['Lao Bảo', 'Lao Bảo, Quảng Trị'],
  ['rừng Sác', 'Rừng Sác, Cần Giờ, Thành phố Hồ Chí Minh'],
  ['Lý Nhơn', 'Lý Nhơn, Cần Giờ, Thành phố Hồ Chí Minh'],
  ['Tỉnh lỵ Quảng Ngãi', 'Trung tâm thành phố Quảng Ngãi, Quảng Ngãi'],
  ['tỉnh lỵ', 'Trung tâm thành phố Quảng Ngãi, Quảng Ngãi'],
  ['thành phố Quảng Ngãi', 'Thành phố Quảng Ngãi, Quảng Ngãi'],
  ['Làng Lạc Phố', 'Làng Lạc Phố, Đức Nhuận, Mộ Đức, Quảng Ngãi'],
  ['xã Bình Khương', 'Xã Bình Khương, Bình Sơn, Quảng Ngãi'],
  ['Phước Bình', 'Phước Bình, Bình Khương, Bình Sơn, Quảng Ngãi'],
  ['Lý Nhơn', 'Lý Nhơn, Cần Giờ, Thành phố Hồ Chí Minh'],
  ['Thủ Dầu Một', 'Thủ Dầu Một, Bình Dương'],
  ['Biên Hòa', 'Biên Hòa, Đồng Nai'],
  ['Chợ Lớn', 'Chợ Lớn, Thành phố Hồ Chí Minh'],
  ['Mỹ Tho', 'Mỹ Tho, Tiền Giang'],
  ['Cần Giờ', 'Cần Giờ, Thành phố Hồ Chí Minh'],
  ['An Giang', 'An Giang, Việt Nam'],
  ['Bình Định', 'Bình Định, Việt Nam'],
  ['Quảng Nam', 'Quảng Nam, Việt Nam'],
  ['Nghĩa Hành', 'Nghĩa Hành, Quảng Ngãi'],
  ['Hành Minh', 'Hành Minh, Nghĩa Hành, Quảng Ngãi'],
  ['Long Phụng', 'Long Phụng, Quảng Ngãi'],
  ['Đức Nhuận', 'Đức Nhuận, Mộ Đức, Quảng Ngãi'],
  ['Sông Vệ', 'Sông Vệ, Tư Nghĩa, Quảng Ngãi'],
  ['An Đại', 'An Đại, Tư Nghĩa, Quảng Ngãi'],
  ['Tư Nghĩa', 'Tư Nghĩa, Quảng Ngãi'],
  ['Tây Ninh', 'Tây Ninh, Việt Nam'],
  ['huyện Sơn Tịnh', 'Huyện Sơn Tịnh, Quảng Ngãi'],
  ['Sơn Tịnh', 'Sơn Tịnh, Quảng Ngãi'],
  ['Phủ Bình Sơn', 'Phủ Bình Sơn, Quảng Ngãi'],
  ['xã Phước Giang', 'Xã Phước Giang, Quảng Ngãi'],
  ['thôn Châu Tử', 'Thôn Châu Tử, Bình Sơn, Quảng Ngãi'],
  ['núi Vạc', 'Núi Vạc, Bình Sơn, Quảng Ngãi'],
  ['Châu Tử', 'Châu Tử, Bình Sơn, Quảng Ngãi'],
  ['tỉnh Quảng Ngãi', 'Tỉnh Quảng Ngãi, Việt Nam'],
  ['Quảng Ngãi', 'Quảng Ngãi, Việt Nam'],
  ['Trường THPT Trần Kỳ Phong', 'Trường THPT Trần Kỳ Phong, Quảng Ngãi'],
  ['làng Tư Cung, Sơn Tịnh, tỉnh Quảng Ngãi', 'Làng Tư Cung, xã Tịnh Khê, Quảng Ngãi'],
  ['phường Trương Quang Trọng', 'Phường Trương Quang Trọng, Quảng Ngãi'],
  ['thôn Trường Thọ Đông', 'Thôn Trường Thọ Đông, Quảng Ngãi'],
  ['Đám Lá Tối Trời', 'Đám Lá Tối Trời, Gò Công, Tiền Giang'],
  ['Bến Tam Thương', 'Bến Tam Thương, sông Trà Khúc, Quảng Ngãi'],
  ['Căng an trí Ba Tơ', 'Căng an trí Ba Tơ, Quảng Ngãi'],
  ['Nhà lưu niệm đồng chí Nguyễn Nghiêm', 'Nhà lưu niệm Nguyễn Nghiêm, Đức Phổ, Quảng Ngãi'],
  ['làng Nhơn Phú', 'Làng Nhơn Phú, Quảng Ngãi'],
  ['Trường Thọ Đông', 'Trường Thọ Đông, Quảng Ngãi'],
  ['sông Trà Khúc', 'Sông Trà Khúc, Quảng Ngãi'],
  ['thành Quảng Ngãi', 'Thành Quảng Ngãi, Quảng Ngãi'],
  ['tỉnh thành Quảng Ngãi', 'Thành Quảng Ngãi, Quảng Ngãi'],
  ['xã Tịnh Khê', 'Xã Tịnh Khê, Quảng Ngãi'],
  ['Tịnh Khê', 'Tịnh Khê, Quảng Ngãi'],
  ['Tuyền Tung', 'Tuyền Tung, Bình Sơn, Quảng Ngãi'],
  ['Bình Sơn', 'Bình Sơn, Quảng Ngãi'],
  ['Gò Công', 'Gò Công, Tiền Giang'],
  ['Tân Hòa', 'Tân Hòa, Gò Công, Tiền Giang'],
  ['Gia Thuận', 'Gia Thuận, Gò Công Đông, Tiền Giang'],
  ['Quảng Châu', 'Quảng Châu, Trung Quốc'],
  ['Côn Đảo', 'Côn Đảo, Bà Rịa - Vũng Tàu'],
  ['thành Gia Định', 'Thành Gia Định, Thành phố Hồ Chí Minh'],
  ['Đại đồn Chí Hòa', 'Đại đồn Chí Hòa, Thành phố Hồ Chí Minh'],
  ['Tân Sở', 'Thành Tân Sở, Cam Lộ, Quảng Trị'],
  ['Quảng Trị', 'Quảng Trị, Việt Nam'],
  ['Trà Khúc', 'Sông Trà Khúc, Quảng Ngãi'],
  ['Thiên Ấn', 'Núi Thiên Ấn, Quảng Ngãi'],
  ['Ba Tơ', 'Ba Tơ, Quảng Ngãi'],
  ['Mỹ Khê', 'Mỹ Khê, Quảng Ngãi'],
  ['Gò Huyện', 'Gò Huyện, Mộ Đức, Quảng Ngãi'],
  ['Tân Hội', 'Tân Hội, Đức Phổ, Quảng Ngãi'],
  ['Đức Phổ', 'Đức Phổ, Quảng Ngãi'],
  ['Phổ Phong', 'Phổ Phong, Đức Phổ, Quảng Ngãi'],
  ['Vạn Tường', 'Vạn Tường, Quảng Ngãi'],
  ['Trung Sơn', 'Trung Sơn, Bình Sơn, Quảng Ngãi'],
  ['Mộ Đức', 'Mộ Đức, Quảng Ngãi'],
  ['Phước Sơn', 'Am Phước Sơn, Quảng Ngãi'],
  ['Huế', 'Huế, Việt Nam'],
  ['sông Trà', 'Sông Trà Khúc, Quảng Ngãi'],
  ['Nhà ngục Kon Tum', 'Di tích lịch sử Nhà ngục Kon Tum, phường Kon Tum, tỉnh Quảng Ngãi'],
  ['phường Kon Tum', 'Phường Kon Tum, tỉnh Quảng Ngãi'],
  ['Kon Tum', 'Kon Tum, tỉnh Quảng Ngãi'],
  ['sông Đăk Bla', 'Sông Đăk Bla, phường Kon Tum, tỉnh Quảng Ngãi'],
  ['Đăk Bla', 'Sông Đăk Bla, phường Kon Tum, tỉnh Quảng Ngãi'],
  ['Đắk Pék', 'Đắk Pék, tỉnh Quảng Ngãi'],
  ['đầm An Khê', 'Đầm An Khê, Sa Huỳnh, Quảng Ngãi'],
  ['Long Thạnh', 'Di chỉ Long Thạnh, Sa Huỳnh, Quảng Ngãi'],
  ['Phú Khương', 'Di chỉ Phú Khương, Sa Huỳnh, Quảng Ngãi'],
  ['Thạnh Đức', 'Di chỉ Thạnh Đức, Sa Huỳnh, Quảng Ngãi'],
]

const HISTORICAL_PEOPLE_SET = [...new Set(HISTORICAL_PEOPLE)].sort((a, b) => b.length - a.length)
const HISTORICAL_PLACE_SET = HISTORICAL_PLACES.sort((a, b) => b[0].length - a[0].length)
const DIRECT_WIKI_URLS = {
  'Trương Định': 'https://vi.wikipedia.org/wiki/Tr%C6%B0%C6%A1ng_%C4%90%E1%BB%8Bnh',
  'Phan Bội Châu': 'https://vi.wikipedia.org/wiki/Phan_B%E1%BB%99i_Ch%C3%A2u',
  'Phan Châu Trinh': 'https://vi.wikipedia.org/wiki/Phan_Ch%C3%A2u_Trinh',
}

function cleanExtractedImageArtifacts(value) {
  return String(value || '')
    // Remove image filenames and any attached thumbnail/path suffixes leaked by PDF text extraction.
    .replace(/\b[\w%().-]+\.(?:jpe?g|png|webp|avif|gif)(?:\/[^\s]*)?/gi, ' ')
    // Remove tracking/query fragments that sometimes follow extracted image links.
    .replace(/\b(?:utm_[a-z_]+|ref|oldid|width|height)=[^\s)]+/gi, ' ')
    .replace(/\b(?:https?:\/\/|www\.)[^\s)]+/gi, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\(\s*\)/g, '')
    .trim()
}

function renderRichText(text, onOpenTerm, enableEntityLinks = true) {
  if (!text) return null
  text = cleanExtractedImageArtifacts(text)
  const knownNames = (enableEntityLinks ? HISTORICAL_PEOPLE_SET : []).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const knownPlaces = (enableEntityLinks ? HISTORICAL_PLACE_SET : []).map(([name]) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const entityPattern = [...knownNames, ...knownPlaces].join('|')
  const glossaryPattern = Object.keys(GLOSSARY_TERMS).sort((a, b) => b.length - a.length).map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  const pattern = new RegExp(entityPattern ? `(\\*[^*]+\\*|${glossaryPattern}|${entityPattern})` : `(\\*[^*]+\\*|${glossaryPattern})`, 'g')
  const chunks = []
  let lastIndex = 0
  let match

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) chunks.push({ type: 'text', value: text.slice(lastIndex, match.index) })
    const value = match[0]
    if (value.startsWith('*') && value.endsWith('*')) {
      const rawTerm = value.slice(1, -1)
      chunks.push({ type: 'term', value: rawTerm.trim(), trailingSpace: /\s$/.test(rawTerm) })
    } else {
      const glossaryKey = Object.keys(GLOSSARY_TERMS).find((key) => normalizeText(key) === normalizeText(value))
      const place = HISTORICAL_PLACE_SET.find(([name]) => name === value)
      chunks.push(glossaryKey ? { type: 'term', value: glossaryKey } : place ? { type: 'place', value, query: place[1] } : { type: 'person', value })
    }
    lastIndex = pattern.lastIndex
  }
  if (lastIndex < text.length) chunks.push({ type: 'text', value: text.slice(lastIndex) })

  return chunks.map((chunk, index) => {
    if (chunk.type === 'term') {
      const termKey = Object.keys(GLOSSARY_TERMS).find((key) => normalizeText(key) === normalizeText(chunk.value))
      return (
        <span key={`term-${index}`}>
          <button
            type="button"
            className="source-term"
            onClick={() => onOpenTerm({
              term: chunk.value,
              definition: termKey
                ? GLOSSARY_TERMS[termKey]
                : 'Tài liệu đánh dấu thuật ngữ này bằng dấu sao nhưng không kèm phần giải thích riêng.',
            })}
            title="Nhấn để xem chú giải thuật ngữ"
          >
            {chunk.value} <span>[?]</span>
          </button>
          {chunk.trailingSpace ? ' ' : ''}
        </span>
      )
    }

    if (chunk.type === 'person') {
      const href = DIRECT_WIKI_URLS[chunk.value]
        || `https://vi.wikipedia.org/w/index.php?search=${encodeURIComponent(chunk.value)}`
      return <a key={`person-${index}`} href={href} target="_blank" rel="noreferrer" className="wiki-inline-link" title={`Tìm ${chunk.value} trên Wikipedia`}>{chunk.value}</a>
    }

    if (chunk.type === 'place') {
      return <a key={`place-${index}`} href={createMapUrl(chunk.query)} target="_blank" rel="noreferrer" className="map-inline-link" title={`Mở ${chunk.value} trên Google Maps`}>{chunk.value}</a>
    }

    const labelledLines = chunk.value.split('\n').map((line, lineIndex) => {
      const labelMatch = line.match(/^([^:\n]{2,52}:)(\s*)(.*)$/)
      return <React.Fragment key={`line-${lineIndex}`}>{labelMatch ? <><strong className="source-inline-label">{labelMatch[1]}</strong>{labelMatch[2]}{labelMatch[3]}</> : line}{lineIndex < chunk.value.split('\n').length - 1 ? <br /> : null}</React.Fragment>
    })
    return <span key={`text-${index}`}>{labelledLines}</span>
  })
}

function SegmentedAnswerBox({
  answerText,
  value,
  onChange,
  disabled,
  onSubmit,
}) {
  const lettersOnly = normalizeText(answerText)
  const slotCount = Math.min(28, Math.max(2, lettersOnly.length))

  return (
    <form className="segmented-quiz-form" onSubmit={onSubmit}>
      <div className="segmented-slots-wrap" aria-label="Ô điền từng ký tự gợi ý">
        {Array.from({ length: slotCount }).map((_, i) => {
          const cleanInput = normalizeText(value)
          const char = cleanInput[i] ? cleanInput[i].toUpperCase() : ''
          return (
            <span
              key={i}
              className={`letter-slot ${char ? 'filled' : ''}`}
              aria-hidden="true"
            >
              {char}
            </span>
          )
        })}
      </div>

      <div className="quiz-answer-form">
        <input
          value={value}
          onChange={onChange}
          placeholder="Nhập đáp án (hiện chữ từng ô phía trên)..."
          aria-label="Câu trả lời"
          disabled={disabled}
        />
        <button type="submit" disabled={!value.trim() || disabled}>
          KIỂM TRA ĐÁP ÁN <span>↗</span>
        </button>
      </div>
    </form>
  )
}

function accountStorageId(account) {
  return account?.user_id || account?.id || 'guest'
}

function getProgressKey(code, account) {
  return account ? `histo-progress-${accountStorageId(account)}-${code}` : `histo-progress-${code}`
}

function readProgress(code, account) {
  const key = getProgressKey(code, account)
  let saved = { attempted: [], correct: [] }
  try {
    const scoped = localStorage.getItem(key)
    if (scoped) saved = JSON.parse(scoped) || saved
    else if (account) {
      // Migrate a pre-account progress record once, so it cannot be copied into later accounts.
      const legacyKey = `histo-progress-${code}`
      const legacyValue = localStorage.getItem(legacyKey)
      if (legacyValue) {
        saved = JSON.parse(legacyValue) || saved
        localStorage.setItem(key, JSON.stringify(saved))
        localStorage.removeItem(legacyKey)
      }
    }
  } catch { /* merge account-level progress below */ }

  const completedKeys = [
    ...(account?.completed_challenges || []).map((value) => `challenge:${value}`),
    ...(account?.reward_keys || []),
  ]
  const accountCorrect = completedKeys.map((value) => {
    const prefix = `challenge:${code}:`
    if (!String(value).startsWith(prefix)) return null
    const level = Number(String(value).slice(prefix.length))
    return Number.isInteger(level) && level >= 1 && level <= 3 ? level - 1 : null
  }).filter((value) => value !== null)
  return {
    attempted: Array.isArray(saved.attempted) ? saved.attempted : [],
    correct: [...new Set([...(Array.isArray(saved.correct) ? saved.correct : []), ...accountCorrect])],
  }
}

function notifyAccountUpdated() {
  window.dispatchEvent(new Event('histo-account-updated'))
}

function extractTimeline(item) {
  const paragraphs = [
    ...(item.intro || []),
    ...(item.sections || []).flatMap((section) => (section.groups || []).flatMap((group) => group.paragraphs || [])),
  ]
  const result = []
  const seen = new Set()
  for (const paragraph of paragraphs) {
    const sentences = String(paragraph || '').split(/(?<=[.!?。])\s+/)
    for (const sentence of sentences) {
      const match = sentence.match(/\b(?:1[0-9]{3}|20[0-9]{2})(?:\s*[–—-]\s*(?:1[0-9]{3}|20[0-9]{2}))?\b/)
      if (!match) continue
      const label = match[0].replace(/\s+/g, ' ')
      if (seen.has(label)) continue
      seen.add(label)
      result.push({ year: label, text: sentence.trim() })
      if (result.length >= 5) return result
    }
  }
  return result
}

const MEMORY_AREAS = [
  { id: 'tay-nguyen', label: 'Bắc Tây Nguyên', x: 178, y: 142, keywords: ['Kon Tum', 'Đăk Tô', 'Đắk Tô', 'Sa Thầy', 'Xơ Đăng', 'Ba Na', 'Tây Nguyên'] },
  { id: 'tra-bong', label: 'Trà Bồng', x: 284, y: 270, keywords: ['Trà Bồng', 'Điện Trường Bà'] },
  { id: 'son-tinh', label: 'Sơn Tịnh · Bình Sơn', x: 374, y: 355, keywords: ['Sơn Tịnh', 'Tịnh Khê', 'Bình Sơn', 'Vạn Tường', 'Ba Gia', 'Châu Sa'] },
  { id: 'ba-to', label: 'Ba Tơ', x: 292, y: 442, keywords: ['Ba Tơ', 'Tịnh Minh', 'An Phú'] },
  { id: 'mo-duc', label: 'Mộ Đức · Đức Phổ', x: 419, y: 472, keywords: ['Mộ Đức', 'Đức Tân', 'Đức Phổ', 'Sa Huỳnh'] },
  { id: 'ly-son', label: 'Lý Sơn · Hoàng Sa', x: 520, y: 286, keywords: ['Lý Sơn', 'Hoàng Sa'] },
  { id: 'quang-ngai', label: 'Quảng Ngãi', x: 384, y: 407, keywords: ['Quảng Ngãi', 'Trà Khúc', 'Cổ Lũy'] },
]

function assignMemoryArea(item) {
  const source = normalizeText(`${item.name || ''} ${item.role || ''} ${(item.intro || []).join(' ')} ${(item.sections || []).flatMap(section => (section.groups || []).flatMap(group => group.paragraphs || [])).join(' ')}`)
  return MEMORY_AREAS.find((area) => area.keywords.some((keyword) => source.includes(normalizeText(keyword)))) || MEMORY_AREAS[6]
}

const HISTO_APP_VERSION = '2026.12.22.7'

function VersionUpdateControl() {
  const [latestVersion, setLatestVersion] = useState(HISTO_APP_VERSION)
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let alive = true
    const checkVersion = async () => {
      try {
        const response = await fetch(`/version.json?check=${Date.now()}`, { cache: 'no-store' })
        if (!response.ok) return
        const data = await response.json()
        if (!alive || !data?.version) return
        setLatestVersion(String(data.version))
        setUpdateAvailable(String(data.version) !== HISTO_APP_VERSION)
      } catch {
        // Offline or not yet deployed: keep the current version control available.
      }
    }
    checkVersion()
    const timer = window.setInterval(checkVersion, 120000)
    const onVisible = () => { if (document.visibilityState === 'visible') checkVersion() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      alive = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const applyUpdate = () => {
    if (updateAvailable) {
      const url = new URL(window.location.href)
      url.searchParams.set('refresh', String(Date.now()))
      window.location.assign(url.toString())
    } else {
      setOpen((value) => !value)
    }
  }

  return (
    <div className={`version-control ${updateAvailable ? 'has-update' : ''}`}>
      <button type="button" className="version-control-button" onClick={applyUpdate} aria-label={updateAvailable ? 'Có phiên bản mới, nhấn để cập nhật website' : `Phiên bản ${HISTO_APP_VERSION}`}>
        <span className="version-dot" />
        {updateAvailable ? 'Cập nhật website' : `Phiên bản ${HISTO_APP_VERSION}`}
      </button>
      {open && !updateAvailable && (
        <div className="version-popover" role="status">
          <strong>HISTO-UNO đang ở phiên bản mới nhất.</strong>
          <span>Phiên bản hiện tại: {HISTO_APP_VERSION}</span>
        </div>
      )}
      {updateAvailable && (
        <span className="version-update-hint" role="status">Có bản mới: {latestVersion}</span>
      )}
    </div>
  )
}

function HomePage({ onOpenItem, onOpenSourceTab, onNavigate, account, onOpenAuth, onSignOut }) {
  const [search, setSearch] = useState('')
  const [activeKind, setActiveKind] = useState('Tất cả')
  const [currentSlide, setCurrentSlide] = useState(0)
  const [showDropdown, setShowDropdown] = useState(false)
  const [expandedMore, setExpandedMore] = useState(false)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % heroSlides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [])

  const filteredItems = useMemo(() => {
    const keyword = normalizeText(search)
    return [...redCardItems, ...colorDossierItems].filter((item) => {
      const content = normalizeText(
        `${item.code} ${item.name} ${item.kind} ${item.role} ${item.badge}`,
      )
      const matchesSearch = content.includes(keyword)
      const matchesKind =
        activeKind === 'Tất cả' ||
        (activeKind === 'Nhân vật (NV)' && item.kind === 'NV') ||
        (activeKind === 'Sự kiện (SK)' && item.kind === 'SK') ||
        (activeKind === 'Di tích (DT)' && item.kind === 'DT') ||
        (activeKind === 'Văn hóa (VH)' && item.kind === 'VH')
      return matchesSearch && matchesKind
    })
  }, [search, activeKind])

  const visiblePreviewPanels = expandedMore
    ? extraPreviewPanels
    : extraPreviewPanels.slice(0, 6)

  function openArchiveSection() {
    setShowDropdown(false)
    onNavigate('/kham-pha')
  }

  return (
    <div className="site-shell">
      <main>
        <section className="hero" id="home">
          {heroSlides.map((slide, index) => (
            <img
              key={slide.image}
              className={`hero-photo ${index === currentSlide ? 'is-active' : ''}`}
              src={slide.image}
              alt={slide.alt}
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          ))}

          <div className="hero-shade" />

          <span className="hero-side-note left-note">
            Hành trình
            <br />
            di sản
          </span>

          <span className="hero-side-note right-note">
            Duyên hải
            <br />
            &amp; đại ngàn
          </span>

          <div className="hero-center">
            <span className="hero-kicker">
              KHO TƯ LIỆU LỊCH SỬ · TỈNH QUẢNG NGÃI
            </span>

            <div className="stamp">
              <span className="stamp-small">
                HISTO-UNO · CHƠI THẺ · GIẢI MÃ SỬ
              </span>
              <h1 className="histo-uno-wordmark">
                HISTO-UNO
              </h1>
              <span className="histo-uno-submark">HISTO-UNO · BẢO TÀNG DI SẢN SỐ</span>
              <span className="stamp-bottom">
                HỒ SƠ NHÂN VẬT · MÃ QR · HỌC LIỆU TƯƠNG TÁC
              </span>
            </div>

            <p className="hero-subtitle">
              Chạm thẻ – Quét mã – Khám phá lịch sử quê hương.
              <br />
              Mỗi thẻ bài mở ra một dấu ấn lịch sử và văn hóa.
            </p>

            <button className="hero-link" type="button" onClick={() => onNavigate('/kham-pha')}>
              KHÁM PHÁ LỊCH SỬ QUẢNG NGÃI <span>↗</span>
            </button>
          </div>

          <div className="hero-dots">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                className={`hero-dot ${index === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Hiển thị ảnh ${index + 1}: ${slide.caption}`}
              />
            ))}
          </div>

          <div className="hero-foot">
            <span>QUẢNG NGÃI HIỆN NAY</span>
            <span>·</span>
            <span>LỊCH SỬ QUẢNG NGÃI</span>
            <span>·</span>
            <span>VIỆT NAM</span>
          </div>
        </section>

        {/* Bộ sưu tập nhân vật được chuyển sang trang khám phá riêng. */}

        <section className="color-section" id="card-rules">
          <div className="color-heading">
            <span className="section-index">02 / HAI KHO TƯ LIỆU</span>
            <h2>
              Hai kho tư liệu,
              <br />
              <i>một dòng chảy lịch sử.</i>
            </h2>
          </div>

          <div className="histo-vault-grid">
            <button type="button" className="histo-vault-card vault-people" style={{backgroundImage:'url("/images/red/nv02.png")'}} onClick={() => onNavigate('/kho-nhan-vat')}>
              <span className="vault-number">01 / KHÔNG GIAN NHÂN VẬT</span>
              <span className="vault-art vault-art-people" aria-hidden="true">✦</span>
              <span className="vault-card-copy"><strong>KHO NHÂN VẬT</strong><small>Những con người làm nên dấu ấn lịch sử Quảng Ngãi.</small><b>19 NHÂN VẬT · KHÁM PHÁ ↗</b></span>
            </button>
            <button type="button" className="histo-vault-card vault-heritage" style={{backgroundImage:'url("/images/color/blue/blue-000.webp")'}} onClick={() => onNavigate('/kho-di-san')}>
              <span className="vault-number">02 / KHÔNG GIAN DI SẢN</span>
              <span className="vault-art vault-art-heritage" aria-hidden="true">❖</span>
              <span className="vault-card-copy"><strong>KHO DI SẢN</strong><small>Sự kiện, di tích và những lớp trầm tích văn hóa bản địa.</small><b>25 HỒ SƠ · KHÁM PHÁ ↗</b></span>
            </button>
          </div>


        </section>


        <section className="project-section" id="project">
          <span className="project-overline">
            HISTO-UNO / ĐỀ TÀI NGHIÊN CỨU KHOA HỌC KỸ THUẬT
          </span>

          <h2>
            Vì sao HISTO-UNO
            <br />
            <i>được hình thành?</i>
          </h2>

          <p>
            HISTO-UNO được xây dựng với mong muốn đưa lịch sử và văn hóa Quảng Ngãi
            đến gần hơn với học sinh bằng một cách học chủ động, trực quan và giàu
            trải nghiệm. Thay vì chỉ tiếp nhận kiến thức qua những trang văn bản,
            người học có thể khám phá từng nhân vật, sự kiện, di tích và di sản
            thông qua một không gian tư liệu số được tổ chức như cuốn sách lịch sử
            mở, nơi mỗi hồ sơ kể lại một lát cắt của vùng đất và con người.
          </p>
          <p>
            Việc kết hợp thẻ bài UNO với mã QR tạo nên cầu nối giữa trò chơi vật lý
            và học liệu số. Mỗi thẻ là một điểm khởi đầu: người chơi quét mã để mở
            hồ sơ, đọc tư liệu, quan sát hình ảnh và tham gia thử thách gắn với
            nội dung lịch sử. Cách tiếp cận này hướng tới việc biến quá trình học
            tập thành hành trình khám phá, ghi nhớ và kết nối tri thức.
          </p>
          <p>
            HISTO-UNO không chỉ hướng đến sự hấp dẫn của một trò chơi, mà còn mong
            muốn góp phần khơi gợi sự quan tâm của thế hệ trẻ đối với quê hương,
            khuyến khích tìm hiểu, trân trọng và lan tỏa những giá trị lịch sử –
            văn hóa Quảng Ngãi trong đời sống hôm nay.
          </p>
          <div className="project-pillars">
            <span>THẺ BÀI VẬT LÝ</span>
            <span>MÃ QR TƯƠNG TÁC</span>
            <span>HỒ SƠ TƯ LIỆU SỐ</span>
            <span>HỌC TẬP QUA TRẢI NGHIỆM</span>
          </div>
        </section>
      </main>

      <footer className="footer project-credit-footer">
        <div className="credit-topline">
          <span className="credit-eyebrow">HỒ SƠ DỰ ÁN · HISTO-UNO</span>
          <a className="credit-backtop" href="#home">
            TRỞ VỀ ĐẦU TRANG ↑
          </a>
        </div>

        <div className="credit-heading">
          <a className="footer-logo" href="#home">
            HISTO-UNO
          </a>
          <p className="credit-motto">
            Chạm thẻ – Quét mã – Khám phá lịch sử quê hương
          </p>
        </div>

        <div className="credit-project">
          <span className="credit-label">TÊN ĐỀ TÀI NGHIÊN CỨU</span>
          <p>“{RESEARCH_TITLE}”</p>
        </div>

        <div className="credit-contest">
          <span className="credit-label">SẢN PHẨM DỰ THI</span>
          <p>
            Cuộc thi nghiên cứu khoa học, kỹ thuật dành cho học sinh trung học cơ
            sở và trung học phổ thông cấp tỉnh
          </p>
        </div>

        <div className="credit-details">
          <div className="credit-detail">
            <span className="credit-label">ĐƠN VỊ</span>
            <strong>Trường THPT Trần Kỳ Phong</strong>
            <span>Xã Bình Sơn, Tỉnh Quảng Ngãi</span>
          </div>

          <div className="credit-detail">
            <span className="credit-label">NHÓM TÁC GIẢ THỰC HIỆN</span>
            <strong>Phạm Ngọc Huyền Trâm</strong>
            <strong>Đoàn Hữu Ánh Vân</strong>
          </div>

          <div className="credit-detail">
            <span className="credit-label">GIÁO VIÊN HƯỚNG DẪN</span>
            <strong>Nguyễn Thị Thùy Chi</strong>
          </div>
        </div>

        <div className="credit-bottom">
          <span>HISTO-UNO · DI SẢN LỊCH SỬ - VĂN HÓA QUẢNG NGÃI</span>
          <span>© 2026 · SẢN PHẨM NGHIÊN CỨU KHOA HỌC KỸ THUẬT</span>
        </div>
      </footer>
    </div>
  )
}

function RedDossierPage({ item, onHome, onOpenSourceTab, onNavigate, account }) {
  const firstAvailable = Math.max(0, (item.questions || []).findIndex((q) => q && !q.locked))
  const qrChallenge = Math.max(0, Math.min(2, Number(new URLSearchParams(window.location.search).get('thu-thach') || 0) - 1))
  const challengeOnly = new URLSearchParams(window.location.search).has('thu-thach')
  const [activeQIndex, setActiveQIndex] = useState(challengeOnly ? qrChallenge : firstAvailable)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [score, setScore] = useState(0)
  const [solvedLevels, setSolvedLevels] = useState(() => readProgress(item.code, account).correct || [])
  const [attemptedLevels, setAttemptedLevels] = useState(() => readProgress(item.code, account).attempted || [])
  const progressKey = getProgressKey(item.code, account)
  const timeline = useMemo(() => extractTimeline(item), [item.code])
  const [viewCount, setViewCount] = useState(() => Number(localStorage.getItem(`histo-profile-views-${item.code}`) || 0))
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [glossaryPopup, setGlossaryPopup] = useState(null)
  const [copiedQr, setCopiedQr] = useState(false)
  const [expandedSection, setExpandedSection] = useState(0)
  const [readerOpen, setReaderOpen] = useState(true)

  const questions = [1, 2, 3].map((level) => item.questions?.[level - 1] || { level, locked: true })
  const availableCount = questions.filter((q) => q && !q.locked && q.question).length
  const currentQuestion = questions[activeQIndex] && !questions[activeQIndex].locked
    ? questions[activeQIndex]
    : null
  const currentSolved = solvedLevels.includes(activeQIndex)
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/ho-so/${item.code}${challengeOnly ? `?thu-thach=${qrChallenge + 1}` : ''}`
    : `/ho-so/${item.code}`
  const completedAll = availableCount > 0 && solvedLevels.length >= availableCount
  const heroLead = item.quotes?.[0] || item.intro?.[0] || item.sections?.[0]?.groups?.[0]?.paragraphs?.[0] || item.badge || ''
  const heroBackdropImage = item.images?.[1]?.src || item.images?.[0]?.src || item.image || ''
  const challengeProgress = availableCount ? Math.min(100, (solvedLevels.length / availableCount) * 100) : 0

  useEffect(() => {
    localStorage.setItem(progressKey, JSON.stringify({ attempted: attemptedLevels, correct: solvedLevels }))
  }, [progressKey, attemptedLevels, solvedLevels])

  useEffect(() => {
    const progress = readProgress(item.code, account)
    setSolvedLevels(progress.correct || [])
    setAttemptedLevels(progress.attempted || [])
  }, [item.code, account?.id, account?.user_id])

  useEffect(() => {
    const key = `histo-profile-views-${item.code}`
    const next = Number(localStorage.getItem(key) || 0) + 1
    localStorage.setItem(key, String(next))
    setViewCount(next)
  }, [item.code])

  useEffect(() => {
    if (!account || challengeOnly) return
    let waited = false
    let scrolled = false
    let rewarded = false
    const maybeReward = () => {
      if (waited && scrolled && !rewarded) {
        rewarded = true
        awardPlayerPoints(`read:${item.code}`, 'read', 3).then(notifyAccountUpdated).catch(() => {})
      }
    }
    const timer = window.setTimeout(() => { waited = true; maybeReward() }, 10000)
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      if (window.scrollY / maxScroll >= 0.22) scrolled = true
      maybeReward()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { window.clearTimeout(timer); window.removeEventListener('scroll', onScroll) }
  }, [item.code, account?.id, account?.user_id, challengeOnly])

  useEffect(() => {
    const nextFirst = Math.max(0, (item.questions || []).findIndex((q) => q && !q.locked))
    const requested = new URLSearchParams(window.location.search).get('thu-thach')
    setActiveQIndex(requested ? Math.max(0, Math.min(2, Number(requested) - 1)) : nextFirst)
    setAnswer('')
    setFeedback('')
    setScore(0)
    setExpandedSection(0)
  }, [item.code])

  function isQuestionUnlocked(index) {
    const question = questions[index]
    return Boolean(question && !question.locked && question.question)
  }

  function nextAvailableIndex(index) {
    for (let i = index + 1; i < questions.length; i += 1) {
      if (questions[i] && !questions[i].locked && questions[i].question) return i
    }
    return -1
  }

  function handleCopyQrLink() {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(shareUrl).catch(() => {})
    setCopiedQr(true)
    window.setTimeout(() => setCopiedQr(false), 2000)
  }

  function handleAnswerSubmit(event) {
    event.preventDefault()
    if (!currentQuestion || !answer.trim() || !isQuestionUnlocked(activeQIndex)) return
    const isCorrect = normalizeText(answer) === normalizeText(currentQuestion.answer)
    if (!attemptedLevels.includes(activeQIndex)) setAttemptedLevels((prev) => [...prev, activeQIndex])
    if (soundEnabled) playTone(isCorrect)
    if (isCorrect) {
      setFeedback('correct')
      if (!solvedLevels.includes(activeQIndex)) {
        const nextSolved = [...solvedLevels, activeQIndex]
        setSolvedLevels(nextSolved)
        awardPlayerPoints(`challenge:${item.code}:${activeQIndex + 1}`, 'challenge', 10).then(notifyAccountUpdated).catch(() => {})
        if (availableCount > 0 && nextSolved.length >= availableCount) {
          awardPlayerPoints(`challenge-set:${item.code}`, 'challenge', 5).then(notifyAccountUpdated).catch(() => {})
        }
      }
    } else {
      setFeedback('wrong')
    }
  }

  return (
    <div className={`epic-dossier-page dossier-color-${item.colorGroup === "TÍM" ? "purple" : item.colorGroup === "XANH LÁ" ? "green" : item.colorGroup === "XANH DƯƠNG" ? "blue" : "red"}`}>
      <div className="dossier-qr-action"><button type="button" className="epic-nav-btn dossier-qr-btn" onClick={handleCopyQrLink}>{copiedQr ? 'ĐÃ COPY LINK QR ✓' : challengeOnly ? `LINK QR · THỬ THÁCH ${qrChallenge + 1}` : `LINK HỒ SƠ · ${item.code}`}</button></div>

      <section className="epic-hero-banner profile-hero-banner">
        <div className="profile-hero-backdrop" aria-hidden="true" style={heroBackdropImage ? { backgroundImage: `linear-gradient(90deg, rgba(25,17,12,.88), rgba(25,17,12,.74)), url("${heroBackdropImage}")` } : undefined} />
        <div className="profile-portrait-wrap">
          {item.image ? <img src={item.image} alt={item.name} className="profile-portrait-image" onError={(event) => { event.currentTarget.style.display = 'none' }} /> : <div className="profile-portrait-placeholder"><span>HISTO-UNO</span><strong>{item.name}</strong><small>TƯ LIỆU HÌNH ẢNH ĐANG CẬP NHẬT</small></div>}
        </div>
        <div className="profile-hero-copy">
          <span className="epic-hero-eyebrow">HỒ SƠ DI SẢN LỊCH SỬ · QUẢNG NGÃI</span>
          <span className="epic-card-badge">{item.kind === 'NV' ? 'NHÂN VẬT LỊCH SỬ' : item.kind === 'SK' ? 'SỰ KIỆN LỊCH SỬ' : item.kind === 'DT' ? 'DI TÍCH LỊCH SỬ' : 'DI SẢN VĂN HÓA'} · THẺ {item.colorGroup || 'ĐỎ'}</span>
          <h1 className="epic-hero-title">{item.name}</h1>
          {heroLead && <p className={`profile-hero-summary ${(item.quotes?.length || /[“”\"]/.test(String(heroLead))) ? 'is-quote' : 'is-lead'}`}>{heroLead}</p>}
          {item.years && !/theo tư liệu\s*pdf/i.test(String(item.years)) && <p className="epic-hero-subtitle">{item.years}</p>}
          <div className="profile-topic-tags"><span>{item.code}</span><span>THẺ {item.colorGroup || 'ĐỎ'}</span><span>{item.role || 'TƯ LIỆU LỊCH SỬ'}</span></div>
          <div className="profile-hero-stats"><span><b>{viewCount.toLocaleString('vi-VN')}</b> lượt mở trên thiết bị</span><span><b>{availableCount}</b> thử thách</span><span><b>{solvedLevels.length}</b> đã hoàn thành</span></div>
          <a href="#red-source-content" className="epic-hero-cta">ĐỌC CÂU CHUYỆN LỊCH SỬ ↓</a>
        </div>
      </section>

      <main id="red-source-content" className="red-source-content">
        {item.intro?.length > 0 && (
          <section className="red-source-intro epic-container" aria-label="Thông tin mở đầu hồ sơ">
            {item.intro.filter((paragraph, index) => !(index === 0 && paragraph === heroLead)).map((paragraph, index) => (
              isPdfImageCaption(item.code, paragraph)
                ? <PdfImagePlaceholder key={index} caption={paragraph} onOpenTerm={setGlossaryPopup} />
                : <p key={index} className={`red-intro-paragraph ${isQuoteParagraph(item.code, index, paragraph) || (item.colorGroup && /[“”"]/.test(String(paragraph))) ? 'red-intro-quote' : ''}`} style={{ whiteSpace: 'pre-line' }}>
                    {renderRichText(paragraph, setGlossaryPopup, true)}
                  </p>
            ))}
          </section>
        )}

        <aside className={`dossier-reader-sidebar ${readerOpen ? '' : 'is-collapsed'}`} aria-label="Danh sách hồ sơ cùng bộ thẻ">
          <div className="reader-sidebar-head">
            <div><span>ĐỌC TIẾP</span><strong>Hồ sơ cùng màu</strong><small>THẺ {item.colorGroup || 'ĐỎ'}</small></div>
            <button type="button" className="reader-sidebar-toggle" onClick={() => setReaderOpen(open => !open)} aria-expanded={readerOpen} aria-label={readerOpen ? 'Thu gọn danh sách hồ sơ' : 'Mở danh sách hồ sơ'}>{readerOpen ? '−' : '+'}</button>
          </div>
          {readerOpen && <div className="reader-sidebar-list">
            {[...redCardItems, ...colorDossierItems].filter(entry => (entry.colorGroup || 'ĐỎ') === (item.colorGroup || 'ĐỎ')).map(entry => (
              <button type="button" key={entry.code} className={entry.code === item.code ? 'is-current' : ''} onClick={() => onNavigate(`/ho-so/${entry.code}`)}>
                <span>{entry.code}</span><strong>{entry.name}</strong><i>›</i>
              </button>
            ))}
          </div>}
          <div className="profile-timeline-block">
            <span className="profile-side-kicker">DÒNG THỜI GIAN</span>
            <strong>Các dấu mốc được ghi lại</strong>
            {timeline.length ? <ol>{timeline.map((entry, index) => <li key={`${entry.year}-${index}`}><b>{entry.year}</b><p>{entry.text}</p></li>)}</ol> : <p className="profile-timeline-empty">Các dấu mốc cụ thể được trình bày trong nội dung hồ sơ.</p>}
          </div>
        </aside>

        <section className="red-sections-accordion epic-container" aria-label="Nội dung hồ sơ">
          {(item.sections || []).map((section, index) => {
            const expanded = expandedSection === index
            return (
              <section className={`red-section-accordion ${expanded ? 'is-expanded' : ''}`} id={`sec-${section.number}`} key={section.number}>
                <button
                  type="button"
                  className="red-section-trigger"
                  aria-expanded={expanded}
                  aria-controls={`red-section-panel-${section.number}`}
                  onClick={() => setExpandedSection((current) => current === index ? -1 : index)}
                >
                  <span className="red-section-number">MỤC {Number(section.number)}</span>
                  <strong>{section.title}</strong>
                  <span className="red-section-toggle" aria-hidden="true">{expanded ? '⌄' : '›'}</span>
                </button>
                {expanded && (
                  <div className="red-section-content" id={`red-section-panel-${section.number}`}>
                    {section.groups?.map((group, groupIndex) => (
                      <div className="red-section-group" key={`${section.number}-${groupIndex}`}>
                        {group.heading && <h3>{group.heading}</h3>}
                        {group.paragraphs?.map((paragraph, paragraphIndex) => (
                          <React.Fragment key={paragraphIndex}>
                            {isPdfImageCaption(item.code, paragraph)
                              ? <PdfImagePlaceholder caption={paragraph} onOpenTerm={setGlossaryPopup} />
                              : <p style={{ whiteSpace: 'pre-line' }}>
                                  {renderRichText(paragraph, setGlossaryPopup, true)}
                                </p>}
                            {item.colorGroup && item.images?.length > 0 && (() => {
                              const sectionIndex = (item.sections || []).findIndex(entry => entry.number === section.number)
                              const flatParagraphs = (item.sections || []).flatMap(entry => (entry.groups || []).flatMap(g => g.paragraphs || []))
                              const preceding = (item.sections || []).slice(0, sectionIndex).reduce((n, entry) => n + (entry.groups || []).reduce((m,g) => m + (g.paragraphs || []).length,0),0)
                                + (section.groups || []).slice(0, groupIndex).reduce((n,g) => n + (g.paragraphs || []).length,0) + paragraphIndex + 1
                              const imageIndex = Math.floor((preceding / Math.max(1, flatParagraphs.length)) * item.images.length) - 1
                              const photo = item.images[imageIndex]
                              const prior = Math.floor(((preceding - 1) / Math.max(1, flatParagraphs.length)) * item.images.length) - 1
                              return photo && imageIndex !== prior ? (
                                <figure className={`color-inline-photo ${imageIndex % 2 ? 'photo-right' : 'photo-left'}`} key={`inline-${imageIndex}`}>
                                  <img src={photo.src} alt={photo.caption || item.name} loading="lazy" onError={(event) => { event.currentTarget.closest('figure')?.classList.add('image-unavailable') }} />
                                  <figcaption>{photo.caption || `${item.name} · Tư liệu hình ảnh`}</figcaption>
                                </figure>
                              ) : null
                            })()}
                          </React.Fragment>
                        ))}
                      </div>
                    ))}


                  </div>
                )}
              </section>
            )
          })}
        </section>
        {!challengeOnly && (
          <section className="challenge-link-panel epic-container" aria-label="Liên kết tạo mã QR">

            <div className="challenge-qr-links">
              {questions.map((q, i) => q && !q.locked && q.question ? (
                <button type="button" key={i} onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/ho-so/${item.code}?thu-thach=${i + 1}`)}>
                  SAO CHÉP LINK QR · THỬ THÁCH {i + 1}
                </button>
              ) : null)}
              {availableCount === 0 && <p className="challenge-pending-note">Thử thách đang chờ nội dung chính thức. Chưa tạo liên kết hoặc mã QR cho mục này.</p>}
            </div>
          </section>
        )}
        {challengeOnly && currentQuestion && (
          <section className="red-challenge epic-container" aria-label={`Thử thách ${qrChallenge + 1}`}>
            <div className="red-challenge-heading">
              <div><span>THỬ THÁCH · {item.code}</span><h3>Khám phá và ghi nhớ tư liệu</h3></div>
              <div className="red-challenge-score-wrap"><div className="red-challenge-score">{solvedLevels.length}/{availableCount} ĐÃ TRẢ LỜI ĐÚNG</div><div className="red-challenge-progress" aria-label={`Tiến độ ${Math.round(challengeProgress)} phần trăm`}><span style={{ width: `${challengeProgress}%` }} /></div></div>
            </div>
            <div className="red-challenge-layout">
              <aside className="red-challenge-profile">
                {item.image && <img src={item.image} alt={item.name} />}
                <span>{item.kind === 'NV' ? 'NHÂN VẬT LỊCH SỬ' : item.kind === 'SK' ? 'SỰ KIỆN LỊCH SỬ' : item.kind === 'DT' ? 'DI TÍCH LỊCH SỬ' : 'DI SẢN VĂN HÓA'}</span>
                <strong>{item.name}</strong><small>{item.code} · {item.years}</small>
              </aside>
              <div className="red-challenge-workspace">
                <div className="red-challenge-tabs"><span className="red-challenge-tab is-active"><span className="challenge-tab-index">0{qrChallenge + 1}</span> THỬ THÁCH {qrChallenge + 1}</span></div>
                <div className="red-challenge-card">
                  <div className="red-challenge-card-top">
                    <span>THỬ THÁCH {qrChallenge + 1}</span>
                    <button type="button" className="epic-sound-btn" onClick={() => setSoundEnabled(v => !v)}>{soundEnabled ? '♫ ÂM THANH BẬT' : '♪ ÂM THANH TẮT'}</button>
                  </div>
                  <div className="challenge-question-kicker"><span>GIẢI MÃ TƯ LIỆU</span><span>10 ĐIỂM</span></div><h4 className="red-challenge-question">{currentQuestion.question}</h4>
                  <SegmentedAnswerBox answerText={currentQuestion.answer} value={answer}
                    onChange={(event) => { setAnswer(event.target.value); if (feedback === 'wrong') setFeedback('') }}
                    disabled={currentSolved} onSubmit={handleAnswerSubmit}/>
                  {feedback === 'wrong' && <div className="quiz-feedback wrong"><strong>Chưa chính xác!</strong><p>Thử lại nhé. Câu trả lời sai chưa hoàn thành thử thách.</p></div>}
                  {feedback === 'correct' && <div className="quiz-feedback correct">
                    <strong>{completedAll ? 'Bạn đã hoàn thành tất cả thử thách của hồ sơ!' : 'Bạn đã trả lời chính xác!'}</strong>
                    {completedAll ? <button type="button" className="next-question-btn" onClick={() => onNavigate('/mat-ma-di-san')}>ĐI ĐẾN GIẢI MẬT MÃ →</button> : <p>Thử thách này đã kết thúc. Muốn làm câu khác, hãy quét QR tương ứng.</p>}
                  </div>}
                  {currentSolved && !feedback && <div className="quiz-feedback correct"><strong>Cậu đã hoàn thành thử thách này rồi.</strong></div>}
                </div>
              </div>
            </div>
          </section>
        )}

      </main>

      <footer className="epic-footer">
        <div className="epic-footer-inner">
          <div>
            <strong>HISTO-UNO · DI SẢN LỊCH SỬ - VĂN HÓA QUẢNG NGÃI</strong>
            <p>Nhóm tác giả: Phạm Ngọc Huyền Trâm, Đoàn Hữu Ánh Vân · GVHD: Nguyễn Thị Thùy Chi · Trường THPT Trần Kỳ Phong</p>
          </div>
          <div className="epic-footer-links">
            <button type="button" onClick={onHome}>TRANG CHỦ</button>
            <button type="button" onClick={() => {
              onHome()
              window.setTimeout(() => document.getElementById('archive')?.scrollIntoView(), 80)
            }}>KHO HỒ SƠ</button>
            <button type="button" onClick={() => onNavigate(`/bo-the/${item.colorGroup === 'ĐỎ' ? 'do' : item.colorGroup === 'TÍM' ? 'tim' : item.colorGroup === 'XANH LÁ' ? 'xanh-la' : 'xanh-duong'}`)}>THẺ MÀU {item.colorGroup}</button>
          </div>
        </div>
      </footer>

      {glossaryPopup && (
        <div className="source-glossary-backdrop" role="dialog" aria-modal="true" onClick={() => setGlossaryPopup(null)}>
          <div className="source-glossary-pop" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setGlossaryPopup(null)} aria-label="Đóng">×</button>
            <span>GIẢI THÍCH THUẬT NGỮ · THẺ MÀU {item.colorGroup || "ĐỎ"}</span>
            <h3>{glossaryPopup.term}</h3>
            <p>{glossaryPopup.definition}</p>
          </div>
        </div>
      )}
    </div>
  )
}


function VaultLandingPage({ type, onNavigate, account }) {
  const isPeople = type === 'people'
  const allItems = [...redCardItems, ...colorDossierItems]
  const people = allItems.filter(item => item.kind === 'NV')
  const heritage = allItems.filter(item => item.kind !== 'NV')
  const count = isPeople ? people.length : heritage.length
  const vaultHeroImages = (isPeople
    ? [colorImageAssets['NV-15']?.[0]?.src, colorImageAssets['NV-19']?.[0]?.src, colorImageAssets['NV-13']?.[0]?.src]
    : [colorImageAssets['DT-02']?.[0]?.src, colorImageAssets['DT-01']?.[0]?.src, colorImageAssets['VH-03']?.[0]?.src]
  ).filter(Boolean).slice(0, 3)
  const groups = isPeople
    ? [
        { id: 'do', title: 'Nhân vật · Thẻ đỏ', color: 'ĐỎ', accent: '#820509', image: '/images/red/nv02.png', count: people.filter(x => x.colorGroup === 'ĐỎ').length, description: 'Những gương mặt gắn với Cần Vương, Duy Tân và phong trào yêu nước.' },
        { id: 'tim', title: 'Nhân vật · Thẻ tím', color: 'TÍM', accent: '#74517f', image: colorImageAssets['NV-13']?.[0]?.src, count: people.filter(x => x.colorGroup === 'TÍM').length, description: 'Những người lãnh đạo, chiến đấu và gìn giữ bản sắc đại ngàn.' },
        { id: 'xanh-la', title: 'Nhân vật · Thẻ xanh lá', color: 'XANH LÁ', accent: '#243f24', image: colorImageAssets['NV-15']?.[0]?.src, count: people.filter(x => x.colorGroup === 'XANH LÁ').length, description: 'Những nhân vật gắn với cao trào Đồng khởi và mùa Xuân giải phóng.' },
        { id: 'xanh-duong', title: 'Nhân vật · Thẻ xanh dương', color: 'XANH DƯƠNG', accent: '#0e3067', image: colorImageAssets['NV-19']?.[0]?.src, count: people.filter(x => x.colorGroup === 'XANH DƯƠNG').length, description: 'Nhân vật văn hóa và lịch sử trong không gian di sản bản địa.' },
      ]
    : [
        { id: 'SK', title: 'Sự kiện lịch sử', accent: '#820509', image: colorImageAssets['SK-07']?.[0]?.src, count: heritage.filter(x => x.kind === 'SK').length, description: 'Những dấu mốc, phong trào và sự kiện lịch sử.' },
        { id: 'DT', title: 'Di tích & khảo cổ', accent: '#0e3067', image: colorImageAssets['DT-02']?.[0]?.src, count: heritage.filter(x => x.kind === 'DT').length, description: 'Không gian di tích, thành cổ và dấu tích khảo cổ.' },
        { id: 'VH', title: 'Văn hóa & lễ hội', accent: '#243f24', image: colorImageAssets['VH-03']?.[0]?.src, count: heritage.filter(x => x.kind === 'VH').length, description: 'Lễ hội, nghệ thuật, phong tục và di sản văn hóa.' },
      ]
  const visibleGroups = groups.filter(group => group.count > 0)
  return <main className={`vault-page ${isPeople ? 'vault-people-page' : 'vault-heritage-page'}`}>
    <header className="collection-page-nav vault-nav">
      <button onClick={() => onNavigate('/kham-pha')}>← LỊCH SỬ QUẢNG NGÃI</button>
      <span>HISTO-UNO / {isPeople ? 'KHO NHÂN VẬT' : 'KHO DI SẢN'}</span>
      <span>{count} HỒ SƠ</span><AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} />
    </header>
    <section className="vault-hero">
      <div className="vault-hero-media" aria-hidden="true">
        {vaultHeroImages.map((image, index) => <img key={`${image}-${index}`} src={image} alt="" loading="eager" />)}
      </div>
      <span className="section-index">KHÔNG GIAN TRƯNG BÀY SỐ · 0{isPeople ? '1' : '2'}</span>
      <h1>{isPeople ? <>Những con người <i>làm nên lịch sử.</i></> : <>Di sản còn mãi <i>với thời gian.</i></>}</h1>
      <p>{isPeople ? 'Gặp gỡ những nhân vật đã góp phần tạo nên diện mạo lịch sử Quảng Ngãi và vùng đất Bắc Tây Nguyên.' : 'Lần theo dấu tích của những sự kiện, di tích, lễ hội và giá trị văn hóa được lưu truyền qua nhiều thế hệ.'}</p>
      <div className="vault-hero-count"><strong>{String(count).padStart(2,'0')}</strong><span>{isPeople ? 'HỒ SƠ NHÂN VẬT' : 'HỒ SƠ DI SẢN'}</span></div>
    </section>
    <section className="vault-category-grid">
      {visibleGroups.map((group,index) => <button key={group.id} style={{'--category-accent': group.accent}} className={`vault-category-card vault-category-${index+1}`} onClick={() => onNavigate(isPeople ? `/kho-nhan-vat/${group.id}` : `/kho-di-san/${group.id.toLowerCase()}`)}>
        <span className="vault-category-media">{group.image ? <img src={group.image} alt="" loading="lazy" onError={e=>e.currentTarget.style.opacity=0}/> : <i aria-hidden="true" />}</span>
        <span className="vault-category-body">
          <span>0{index+1} / PHÂN LOẠI</span><strong>{group.title}</strong><small>{group.description}</small><b>{group.count} HỒ SƠ · MỞ KHÔNG GIAN ↗</b>
        </span>
      </button>)}
    </section>
    <section className="vault-color-shortcuts">
      <span className="section-index">BỘ SƯU TẬP THEO SẮC MÀU</span>
      <div>{colorGroups.map(g=><button key={g.color} className={`vault-color-chip ${g.className}`} onClick={()=>onNavigate(`/bo-the/${g.color==='ĐỎ'?'do':g.color==='TÍM'?'tim':g.color==='XANH LÁ'?'xanh-la':'xanh-duong'}`)}>THẺ {g.color}</button>)}</div>
    </section>
  </main>
}

function VaultListPage({ type, filter, onNavigate, account }) {
  const allItems = [...redCardItems, ...colorDossierItems]
  const isPeople = type === 'people'
  const colorMap = { do:'ĐỎ', tim:'TÍM', 'xanh-la':'XANH LÁ', 'xanh-duong':'XANH DƯƠNG' }
  const items = allItems.filter(item => {
    if (isPeople && item.kind !== 'NV') return false
    if (!isPeople && item.kind === 'NV') return false
    if (!filter || filter === 'all') return true
    if (colorMap[filter]) return item.colorGroup === colorMap[filter]
    return item.kind === filter.toUpperCase()
  })
  const [search,setSearch] = useState('')
  const colorFromRoute = colorMap[filter] || 'Tất cả'
  const [color,setColor] = useState(colorFromRoute)
  const visible = items.filter(item => (color === 'Tất cả' || item.colorGroup === color) && normalizeText(`${item.name} ${item.code}`).includes(normalizeText(search)))
  return <main className="vault-page vault-list-page">
    <header className="collection-page-nav vault-nav"><button onClick={()=>onNavigate(isPeople?'/kho-nhan-vat':'/kho-di-san')}>← QUAY LẠI KHO</button><span>HISTO-UNO / DANH MỤC HỒ SƠ</span><span>{visible.length} KẾT QUẢ</span><AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} /></header>
    <section className="vault-list-heading"><span className="section-index">{isPeople?'KHO NHÂN VẬT':'KHO DI SẢN'} · DANH SÁCH</span><h1>{isPeople?'Chân dung lịch sử.':'Những lớp trầm tích di sản.'}</h1><p>Chọn một hồ sơ để mở không gian đọc và khám phá tư liệu.</p>
      <div className="vault-list-tools"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm theo tên hoặc mã hồ sơ..."/>{colorFromRoute === 'Tất cả' ? <select value={color} onChange={e=>setColor(e.target.value)}><option>Tất cả</option><option>ĐỎ</option><option>TÍM</option><option>XANH LÁ</option><option>XANH DƯƠNG</option></select> : <span className="vault-active-filter">ĐANG XEM · THẺ {colorFromRoute}</span>}</div>
    </section>
    <section className="vault-result-grid">
      {visible.map((item,index)=><button className={`vault-result-card ${item.colorGroup==='ĐỎ'?'tone-red':item.colorGroup==='TÍM'?'tone-purple':item.colorGroup==='XANH LÁ'?'tone-green':'tone-blue'}`} key={item.code} onClick={()=>onNavigate(`/ho-so/${item.code}`)}>
        <span className="vault-result-image">{item.image?<img src={item.image} alt={item.name} loading="lazy" onError={e=>e.currentTarget.style.opacity=0}/>:<span className="vault-image-placeholder">HISTO-UNO<br/>TƯ LIỆU ĐANG CẬP NHẬT</span>}<i>{String(index+1).padStart(2,'0')}</i></span>
        <span className="vault-result-meta">THẺ {item.colorGroup} · {item.code}</span><strong>{item.name}</strong><small>{item.role || (item.kind==='SK'?'SỰ KIỆN LỊCH SỬ':item.kind==='DT'?'DI TÍCH':'DI SẢN VĂN HÓA')}</small><b>ĐỌC HỒ SƠ ↗</b>
      </button>)}
      {!visible.length && <p className="vault-no-results">Không tìm thấy hồ sơ phù hợp.</p>}
    </section>
  </main>
}

function ArchiveHubPage({ onHome, onNavigate, account }) {
  const peopleCount = [...redCardItems,...colorDossierItems].filter(item=>item.kind==='NV').length
  const heritageCount = [...redCardItems,...colorDossierItems].filter(item=>item.kind!=='NV').length
  const peopleBackdrop = '/images/red/nv02.png'
  const heritageBackdrop = '/images/color/blue/blue-000.webp'
  return <main className="collection-page archive-hub-page">
    <header className="collection-page-nav"><button type="button" onClick={onHome}>← TRANG CHỦ</button><span>HISTO-UNO / KHÔNG GIAN KHÁM PHÁ</span><span>HAI KHO TƯ LIỆU</span><AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} /></header>
    <section className="collection-page-intro"><span className="section-index">01 / KHÁM PHÁ LỊCH SỬ QUẢNG NGÃI</span><h1>Mở trang sử, <i>chạm miền di sản.</i></h1><p>Hai không gian trưng bày kết nối những con người, sự kiện và giá trị văn hóa của Quảng Ngãi.</p></section>
    <section className="archive-color-gallery vault-entry-grid">
      <button className="archive-color-tile vault-entry-people" style={{backgroundImage:`linear-gradient(90deg,rgba(35,21,16,.68),rgba(73,40,30,.24)),url("${peopleBackdrop}")`}} onClick={()=>onNavigate('/kho-nhan-vat')}><span>01 / CHÂN DUNG LỊCH SỬ</span><strong>Kho nhân vật</strong><small>Những con người làm nên dấu ấn của một vùng đất.</small><b>{peopleCount} NHÂN VẬT · KHÁM PHÁ ↗</b></button>
      <button className="archive-color-tile vault-entry-heritage" style={{backgroundImage:`linear-gradient(90deg,rgba(18,43,42,.70),rgba(28,75,73,.26)),url("${heritageBackdrop}")`}} onClick={()=>onNavigate('/kho-di-san')}><span>02 / KÝ ỨC DI SẢN</span><strong>Kho di sản</strong><small>Sự kiện, di tích, lễ hội và văn hóa bản địa.</small><b>{heritageCount} HỒ SƠ · KHÁM PHÁ ↗</b></button>
    </section>
    <footer className="collection-page-footer"><span>HISTO-UNO · DI SẢN LỊCH SỬ – VĂN HÓA QUẢNG NGÃI</span><button type="button" onClick={onHome}>TRỞ VỀ TRANG CHỦ ↑</button></footer>
  </main>
}

function RedCollectionPage({ onHome, onOpenItem, onNavigate, account }) {
  const people = redCardItems.filter((item) => item.kind === 'NV')
  const events = redCardItems.filter((item) => item.kind === 'SK')
  return (
    <main className="collection-page">
      <header className="collection-page-nav collection-main-nav">
        <button type="button" className="collection-nav-brand" onClick={() => onNavigate('/')}>HISTO-UNO</button>
        <nav aria-label="Điều hướng chính">
          <button type="button" onClick={() => onNavigate('/')}>Trang chủ</button>
          <button type="button" onClick={() => onNavigate('/kham-pha')}>Lịch sử Quảng Ngãi</button>
          <button type="button" onClick={() => onNavigate('/kho-nhan-vat')}>Kho nhân vật</button>
          <button type="button" onClick={() => onNavigate('/kho-di-san')}>Kho di sản</button>
          <button type="button" onClick={() => onNavigate('/kho-luu-tru')}>Kho lưu trữ</button>
          <button type="button" onClick={() => onNavigate('/#project')}>Về dự án</button>
        </nav>
        <AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} />
      </header>
      <section className="collection-page-intro">
        <span className="section-index">01 / BỘ SƯU TẬP · THẺ MÀU ĐỎ</span>
        <h1>Ngọn lửa <i>Cần Vương.</i></h1>
        <p>Không gian trưng bày hồ sơ nhân vật và sự kiện lịch sử thuộc bộ thẻ đỏ. Chọn một hồ sơ để khám phá tư liệu, dấu mốc và câu hỏi tương tác.</p>
        <div className="collection-stats"><strong>09 <small>NHÂN VẬT</small></strong><strong>02 <small>SỰ KIỆN</small></strong><strong>11 <small>HỒ SƠ SỐ</small></strong></div>
      </section>
      <section className="collection-gallery">
        <div className="gallery-heading"><span>01 — NHÂN VẬT LỊCH SỬ</span><span>CHỌN HỒ SƠ ↗</span></div>
        <div className="museum-grid">
          {people.map((item, index) => (
            <button className="museum-card" type="button" key={item.code} onClick={() => onOpenItem(item.code)}>
              <span className="museum-image"><img src={item.image} alt={item.name} loading="lazy"/><i>{String(index + 1).padStart(2, '0')}</i></span>
              <span className="museum-meta">THẺ ĐỎ · {item.code}</span>
              <strong>{item.name}</strong>
              <span className="museum-role">{item.role || item.badge}</span>
              <span className="museum-open">MỞ HỒ SƠ <b>↗</b></span>
            </button>
          ))}
        </div>
      </section>
      <section className="collection-events">
        <div className="gallery-heading"><span>02 — SỰ KIỆN & PHONG TRÀO</span><span>HỒ SƠ TƯ LIỆU</span></div>
        <div className="event-grid">
          {events.map((item) => (
            <button className="event-card" key={item.code} type="button" onClick={() => onOpenItem(item.code)}>
              <span className="event-card-image"><img src={item.image} alt={item.name} loading="lazy" /></span>
              <span>{item.code} · SỰ KIỆN</span><strong>{item.name}</strong><small>{item.badge}</small><b>MỞ HỒ SƠ ↗</b>
            </button>
          ))}
        </div>
      </section>
      <footer className="collection-page-footer"><span>HISTO-UNO · DI SẢN LỊCH SỬ – VĂN HÓA QUẢNG NGÃI</span><button type="button" onClick={onHome}>TRỞ VỀ TRANG CHỦ ↑</button></footer>
    </main>
  )
}

function AccountCorner({ account, onOpenAuth, onSignOut }) {
  const [open, setOpen] = useState(false)
  const avatarKey = account
    ? `histo-avatar-${account.user_id || account.id || account.nickname}`
    : ''
  const [avatar, setAvatar] = useState(() => {
    try { return avatarKey ? localStorage.getItem(avatarKey) || '' : '' } catch { return '' }
  })

  useEffect(() => {
    try { setAvatar(avatarKey ? localStorage.getItem(avatarKey) || '' : '') } catch { setAvatar('') }
  }, [avatarKey])

  function chooseAvatar(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      window.alert('Vui lòng chọn một tệp hình ảnh.')
      event.target.value = ''
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      window.alert('Ảnh tối đa 8 MB. Hãy chọn ảnh nhỏ hơn.')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const source = new Image()
      source.onload = () => {
        const edge = 320
        const scale = Math.min(1, edge / Math.max(source.width, source.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(source.width * scale))
        canvas.height = Math.max(1, Math.round(source.height * scale))
        const context = canvas.getContext('2d')
        if (!context) return
        context.drawImage(source, 0, 0, canvas.width, canvas.height)
        const optimized = canvas.toDataURL('image/jpeg', 0.82)
        try {
          localStorage.setItem(avatarKey, optimized)
          setAvatar(optimized)
        } catch {
          window.alert('Không thể lưu ảnh trên thiết bị. Hãy chọn ảnh có dung lượng nhỏ hơn.')
        }
      }
      source.onerror = () => window.alert('Không thể đọc ảnh này. Hãy thử một ảnh khác.')
      source.src = String(reader.result || '')
    }
    reader.onerror = () => window.alert('Không thể mở tệp ảnh này.')
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  return <div className="account-corner">
    <button
      type="button"
      className={`account-avatar ${avatar ? 'has-profile-photo' : ''}`}
      onClick={() => account ? setOpen((value) => !value) : onOpenAuth?.()}
      aria-label={account ? 'Mở hồ sơ tài khoản' : 'Đăng nhập hoặc tạo tài khoản'}
      title={account ? 'Hồ sơ tài khoản' : 'Đăng nhập / đăng ký'}
    >
      {avatar
        ? <img src={avatar} alt={`Ảnh đại diện ${account?.nickname || ''}`} />
        : account?.nickname
          ? account.nickname.slice(0, 1).toLocaleUpperCase('vi')
          : <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.2c.6-3.5 3.6-5.7 7.5-5.7s6.9 2.2 7.5 5.7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>}
    </button>
    {open && account && <div className="account-popover">
      <span className="account-popover-kicker">HỒ SƠ NGƯỜI CHƠI</span>
      <strong>{account.nickname || 'Tài khoản HISTO-UNO'}</strong>
      <div className="account-avatar-editor">
        <span className="account-avatar-preview">
          {avatar ? <img src={avatar} alt="" /> : (account.nickname?.slice(0, 1).toLocaleUpperCase('vi') || 'H')}
        </span>
        <label className="account-avatar-upload">
          ĐỔI ẢNH ĐẠI DIỆN
          <input type="file" accept="image/*" onChange={chooseAvatar} aria-label="Chọn ảnh đại diện từ thiết bị" />
        </label>
      </div>
      <div className="account-popover-stats"><span><b>{Number(account.score || 0)}</b> điểm</span><span><b>{Number(account.visits || 0)}</b> lượt truy cập</span></div>
      <button type="button" onClick={() => { setOpen(false); onOpenAuth?.() }}>ĐỔI TÀI KHOẢN</button>
      <button type="button" className="account-logout" onClick={() => { setOpen(false); onSignOut?.() }}>ĐĂNG XUẤT</button>
    </div>}
  </div>
}

function AuthModal({ onSuccess }) {
  const [mode, setMode] = useState('signup')
  const [nickname, setNickname] = useState(localStorage.getItem('histo-nickname') || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa trùng khớp.')
      return
    }
    setBusy(true)
    try {
      const profile = mode === 'signup'
        ? await createPlayerAccount(nickname, password)
        : await loginPlayerAccount(nickname, password)
      localStorage.setItem('histo-nickname', profile.nickname)
      onSuccess(profile, mode === 'signup')
    } catch (exception) {
      setError(exception?.message || 'Không thể hoàn tất tài khoản. Vui lòng thử lại.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="auth-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-title">
    <div className="auth-panel">
      <div className="auth-art">
        <span className="auth-art-mark">H</span>
        <span className="auth-art-kicker">HISTO-UNO · KHO TƯ LIỆU SỐ</span>
        <strong>Mỗi dấu ấn<br/><i>mở một trang sử.</i></strong>
        <p>Đăng ký hồ sơ người chơi để lưu hành trình khám phá, thử thách và điểm tích lũy của bạn.</p>
        <div className="auth-art-foot">CHẠM THẺ · QUÉT MÃ · KHÁM PHÁ LỊCH SỬ</div>
      </div>
      <div className="auth-form-side">
        <span className="auth-form-eyebrow">KHÔNG CẦN EMAIL · KHÔNG CẦN GOOGLE</span>
        <h2 id="auth-title">{mode === 'signup' ? <>Tạo hồ sơ <i>người chơi.</i></> : <>Chào mừng <i>trở lại.</i></>}</h2>
        <p className="auth-form-description">{mode === 'signup' ? 'Chọn nickname và mật khẩu để bắt đầu lưu lượt truy cập, kết quả tìm hiểu và thứ hạng.' : 'Đăng nhập bằng nickname và mật khẩu đã đăng ký trên hệ thống.'}</p>
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="histo-nickname">NICKNAME</label>
          <input id="histo-nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="Ví dụ: SuuTamVien" autoComplete="username" maxLength={24} required />
          <label htmlFor="histo-password">MẬT KHẨU</label>
          <input id="histo-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Tối thiểu 8 ký tự" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required />
          {mode === 'signup' && <>
            <label htmlFor="histo-confirm-password">NHẬP LẠI MẬT KHẨU</label>
            <input id="histo-confirm-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Xác nhận mật khẩu" autoComplete="new-password" required />
          </>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'ĐANG XỬ LÝ…' : mode === 'signup' ? 'TẠO TÀI KHOẢN & VÀO WEBSITE ↗' : 'ĐĂNG NHẬP ↗'}</button>
        </form>
        <div className="auth-mode-switch">
          {mode === 'signup' ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
          <button type="button" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError('') }}>{mode === 'signup' ? 'Đăng nhập' : 'Tạo tài khoản mới'}</button>
        </div>
        <p className="auth-local-note">{cloudEnabled ? 'Tài khoản và điểm số được đồng bộ với máy chủ của dự án.' : 'Bản chưa kết nối máy chủ: tài khoản và bảng xếp hạng chỉ lưu trên trình duyệt hiện tại.'}</p>
      </div>
    </div>
  </div>
}

function CodeBreakingPage({onNavigate, account}) {
 const [code,setCode]=useState('')
 return <main className="collection-page code-breaking-page"><header className="collection-page-nav"><button onClick={()=>onNavigate('/')}>← TRANG CHỦ</button><span>HISTO-UNO</span><AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} /></header><section className="collection-page-intro"><span className="section-index">KHU VỰC RIÊNG</span><h1>Mật mã <i>Di sản.</i></h1><p>Các ký tự và mật mã sẽ được bổ sung khi có bộ đáp án chính thức.</p><label>Nhập mật mã của hồ sơ đã hoàn thành</label><input value={code} onChange={e=>setCode(e.target.value)} placeholder="Nhập mật mã..." /><p>Chưa thể xác nhận hoặc cộng điểm vì mật mã chính thức chưa được cung cấp.</p></section></main>
}



function ColorSourceCollection({color,onNavigate,account}) {
 const items = colorDossierItems.filter(item => item.colorGroup === color)
 const slug = color === 'TÍM' ? 'purple' : color === 'XANH LÁ' ? 'green' : 'blue'
 const collectionTitle = color === 'TÍM' ? 'Khởi Nghĩa Ba Tơ & Đại ngàn Bắc Tây Nguyên' : color === 'XANH LÁ' ? 'Cao Trào Đồng Khởi & Mùa Xuân Giải Phóng' : 'Dấu Ấn Di Tích & Văn Hóa Bản Địa'
 return <main className={`collection-page archive-hub-page color-collection color-${slug}`}>
  <header className="collection-page-nav collection-main-nav">
   <button type="button" onClick={()=>onNavigate('/kham-pha')}>← BỘ SƯU TẬP</button><span>HISTO-UNO · {color}</span>
   <nav><button onClick={()=>onNavigate('/')}>Trang chủ</button><button onClick={()=>onNavigate('/kham-pha')}>Lịch sử Quảng Ngãi</button><button onClick={()=>onNavigate('/kho-nhan-vat')}>Kho nhân vật</button><button onClick={()=>onNavigate('/kho-di-san')}>Kho di sản</button><button onClick={()=>onNavigate('/kho-luu-tru')}>Kho lưu trữ</button><button onClick={()=>onNavigate('/#project')}>Về dự án</button></nav>
   <AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} />
  </header>
  <section className="collection-page-intro"><span className="section-index">BỘ SƯU TẬP · THẺ {color} · {items.length} HỒ SƠ</span><h1>{collectionTitle.split(" & ")[0]} <i>{collectionTitle.includes(" & ") ? `& ${collectionTitle.split(" & ").slice(1).join(" & ")}` : ""}</i></h1><p>Một mạch chủ đề trong không gian lịch sử – văn hóa Quảng Ngãi. Chọn hồ sơ để đọc tư liệu và khám phá hình ảnh.</p></section>
  <section className="collection-gallery">
   <div className="gallery-heading"><span>01 — DANH MỤC HỒ SƠ</span><span>{items.length} HỒ SƠ</span></div>
   <div className="museum-grid color-museum-grid">
   {items.map((item,index)=><button className="museum-card" type="button" key={item.code} onClick={()=>onNavigate(`/ho-so/${item.code}`)}>
    <span className="museum-image">{item.image ? <img src={item.image} alt={item.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} /> : <span className="museum-image-empty">HISTO-UNO<br/><small>Tư liệu đang được cập nhật</small></span>}<i>{String(index+1).padStart(2,'0')}</i></span>
    <span className="museum-meta">THẺ {color} · {item.code}</span><strong>{item.name}</strong><span className="museum-role">{item.role}</span><span className="museum-open">MỞ HỒ SƠ <b>↗</b></span>
   </button>)}
   </div>
  </section>
 </main>
}

function SavedChallengesPage({ onNavigate, account }) {
  const [records, setRecords] = useState([])
  const [selected, setSelected] = useState([])
  const [confirmAll, setConfirmAll] = useState(false)
  const [notice, setNotice] = useState('')

  const refresh = () => {
    const allItems = [...redCardItems, ...colorDossierItems]
    const found = []
    for (const item of allItems) {
      try {
        const data = JSON.parse(localStorage.getItem(getProgressKey(item.code, account)) || '{}')
        for (const level of (data.correct || [])) {
          const q = item.questions?.[level]
          if (q && q.question) found.push({ id: `${item.code}:${level}`, code: item.code, level, name: item.name, color: item.colorGroup || 'ĐỎ', question: q.question })
        }
      } catch {}
    }
    setRecords(found)
    setSelected((prev) => prev.filter((id) => found.some((r) => r.id === id)))
  }
  useEffect(() => { refresh() }, [])

  function deleteSelected() {
    const byCode = new Map()
    for (const id of selected) {
      const [code, levelText] = id.split(':')
      if (!byCode.has(code)) byCode.set(code, new Set())
      byCode.get(code).add(Number(levelText))
    }
    for (const [code, levels] of byCode) {
      try {
        const key = getProgressKey(code, account)
        const data = JSON.parse(localStorage.getItem(key) || '{}')
        data.correct = (data.correct || []).filter((level) => !levels.has(level))
        data.attempted = (data.attempted || []).filter((level) => !levels.has(level))
        if (!data.correct.length && !data.attempted.length) localStorage.removeItem(key)
        else localStorage.setItem(key, JSON.stringify(data))
      } catch {}
    }
    setSelected([]); setNotice('Đã xóa những thử thách được chọn.'); refresh()
  }
  function deleteAll() {
    for (const item of [...redCardItems, ...colorDossierItems]) localStorage.removeItem(getProgressKey(item.code, account))
    setSelected([]); setConfirmAll(false); setNotice('Đã xóa toàn bộ dữ liệu thử thách trên thiết bị này.'); refresh()
  }

  return <main className="collection-page saved-challenges-page">
    <header className="collection-page-nav"><button type="button" onClick={() => onNavigate('/')}>← TRANG CHỦ</button><span>HISTO-UNO</span><strong>KHO LƯU TRỮ</strong><AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} /></header>
    <section className="saved-intro"><span className="section-index">HÀNH TRÌNH CỦA BẠN</span><h1>Kho lưu <i>trữ.</i></h1><p>Những thử thách bạn đã trả lời chính xác được lưu tại đây. Chọn từng mục để xóa hoặc bắt đầu một ván chơi mới bằng cách xóa dữ liệu đã lưu.</p><div className="saved-summary"><strong>{records.length}</strong><span>THỬ THÁCH ĐÃ HOÀN THÀNH</span></div></section>
    <section className="saved-list-wrap">
      <div className="saved-toolbar"><label><input type="checkbox" checked={records.length > 0 && selected.length === records.length} onChange={(e) => setSelected(e.target.checked ? records.map(r => r.id) : [])}/> Chọn tất cả</label><button type="button" disabled={!selected.length} onClick={deleteSelected}>Xóa mục đã chọn ({selected.length})</button><button type="button" className="saved-delete-all" disabled={!records.length} onClick={() => setConfirmAll(true)}>Xóa tất cả dữ liệu</button></div>
      {notice && <p className="saved-notice" role="status">{notice}</p>}
      {records.length ? <div className="saved-cards">{records.map((r) => <article className="saved-card" key={r.id}><label className="saved-check"><input type="checkbox" checked={selected.includes(r.id)} onChange={(e) => setSelected(prev => e.target.checked ? [...prev, r.id] : prev.filter(id => id !== r.id))}/></label><div className="saved-card-copy"><span>{r.color} · {r.code} · THỬ THÁCH {r.level + 1}</span><h3>{r.name}</h3><p>{r.question}</p><b>✓ ĐÃ TRẢ LỜI ĐÚNG</b></div></article>)}</div> : <div className="saved-empty"><span>✦</span><h2>Chưa có thử thách nào được lưu</h2><p>Khi bạn trả lời đúng một thử thách, hồ sơ sẽ xuất hiện tại đây.</p><button type="button" onClick={() => onNavigate('/kham-pha')}>KHÁM PHÁ CÁC BỘ THẺ</button></div>}
    </section>
    {confirmAll && <div className="source-glossary-backdrop" role="dialog" aria-modal="true"><div className="source-glossary-pop saved-confirm"><button type="button" aria-label="Đóng" onClick={() => setConfirmAll(false)}>×</button><span>XÁC NHẬN XÓA DỮ LIỆU</span><h3>Xóa toàn bộ dữ liệu đã lưu?</h3><p>Toàn bộ trạng thái hoàn thành và lượt thử của các hồ sơ trên thiết bị này sẽ được xóa. Bạn có thể quét QR để chơi lại.</p><div><button type="button" onClick={() => setConfirmAll(false)}>HỦY</button><button type="button" onClick={deleteAll}>XÓA TẤT CẢ</button></div></div></div>}
  </main>
}


function MemoryMapPage({ onNavigate, account }) {
  const allItems = [...redCardItems, ...colorDossierItems]
  const [activeArea, setActiveArea] = useState(MEMORY_AREAS[6])
  const [kindFilter, setKindFilter] = useState('Tất cả')
  const areaItems = allItems.filter((item) => assignMemoryArea(item).id === activeArea.id)
  const visibleItems = areaItems.filter((item) => kindFilter === 'Tất cả' || item.kind === kindFilter)
  const totalMapped = allItems.length

  return <main className="memory-map-page">
    <header className="collection-page-nav memory-map-nav">
      <button type="button" onClick={() => onNavigate('/')}>← TRANG CHỦ</button>
      <span>HISTO-UNO / BẢN ĐỒ KÝ ỨC</span>
      <nav><button type="button" onClick={() => onNavigate('/kho-nhan-vat')}>NHÂN VẬT</button><button type="button" onClick={() => onNavigate('/kho-di-san')}>DI SẢN</button></nav>
      <AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} />
    </header>
    <section className="memory-map-hero">
      <div className="memory-map-hero-art" aria-hidden="true"><span>HISTO</span><span>UNO</span></div>
      <span className="memory-map-kicker">KHÔNG GIAN ĐỊA LÝ · LỊCH SỬ · VĂN HÓA</span>
      <h1>Bản đồ <i>ký ức.</i></h1>
      <p>Mỗi địa danh mở ra một lớp trầm tích lịch sử – nơi nhân vật, sự kiện và di sản kết nối thành câu chuyện của vùng đất Quảng Ngãi và Bắc Tây Nguyên.</p>
      <div className="memory-map-hero-stats"><span><b>{totalMapped}</b> HỒ SƠ TRÊN BẢN ĐỒ</span><span><b>{MEMORY_AREAS.length}</b> CỤM ĐỊA DANH</span><span><b>04</b> SẮC THẺ HISTO-UNO</span></div>
    </section>
    <section className="memory-map-workspace">
      <aside className="memory-area-panel">
        <div className="memory-panel-heading"><span>01 / CHỌN THEO VÙNG</span><strong>Dấu ấn địa danh</strong><small>Chọn một khu vực để lọc hồ sơ</small></div>
        <div className="memory-area-list">
          {MEMORY_AREAS.map((area, index) => {
            const count = allItems.filter((item) => assignMemoryArea(item).id === area.id).length
            return <button type="button" key={area.id} className={activeArea.id === area.id ? 'is-active' : ''} onClick={() => setActiveArea(area)}>
              <span className="memory-area-number">{String(index + 1).padStart(2, '0')}</span><span className="memory-area-copy"><b>{area.label}</b><small>{count} hồ sơ liên quan</small></span><i>›</i>
            </button>
          })}
        </div>
        <div className="memory-area-foot"><b>{totalMapped}</b><span>HỒ SƠ ĐƯỢC KẾT NỐI</span><p>Địa danh được nhận diện từ nội dung hồ sơ hiện có.</p></div>
      </aside>
      <div className="memory-map-canvas-wrap">
        <div className="memory-map-canvas-heading"><span>LƯỢC ĐỒ KÝ ỨC HISTO-UNO</span><small>Chọn các điểm đánh dấu trên bản đồ</small></div>
        <div className="memory-map-canvas">
          <svg className="memory-region-svg" viewBox="0 0 620 650" role="img" aria-label="Lược đồ minh họa các vùng địa danh lịch sử Quảng Ngãi và Bắc Tây Nguyên">
            <defs>
              <pattern id="memory-paper-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="#b79b70" strokeWidth=".45" opacity=".27"/></pattern>
              <pattern id="memory-hills" width="90" height="70" patternUnits="userSpaceOnUse"><path d="M8 55 Q25 25 42 55 T78 55" fill="none" stroke="#9e8c6b" strokeWidth="1" opacity=".35"/><path d="M24 22 Q42 3 58 22" fill="none" stroke="#9e8c6b" strokeWidth=".7" opacity=".23"/></pattern>
              <linearGradient id="memory-sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d4ded7"/><stop offset="1" stopColor="#c5d4d0"/></linearGradient>
              <filter id="memory-pin-shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#34271b" floodOpacity=".22"/></filter>
            </defs>
            <rect width="620" height="650" fill="#f4ecd9"/>
            <rect width="620" height="650" fill="url(#memory-paper-grid)"/>
            <path d="M432 0 C414 60 450 92 424 148 C400 204 451 245 422 297 C398 350 442 389 420 447 C401 501 431 553 409 650 L620 650 L620 0 Z" fill="url(#memory-sea)" opacity=".9"/>
            <path d="M432 0 C414 60 450 92 424 148 C400 204 451 245 422 297 C398 350 442 389 420 447 C401 501 431 553 409 650" fill="none" stroke="#718c84" strokeWidth="3"/>
            <path d="M0 0 L388 0 Q372 45 359 82 Q331 128 342 173 Q351 209 320 252 Q295 288 319 328 Q331 364 290 405 Q265 443 291 485 Q310 534 270 580 L230 650 L0 650 Z" fill="#e4d8bc" stroke="#9f8965" strokeWidth="2"/>
            <path d="M0 0 L388 0 Q372 45 359 82 Q331 128 342 173 Q351 209 320 252 Q295 288 319 328 Q331 364 290 405 Q265 443 291 485 Q310 534 270 580 L230 650 L0 650 Z" fill="url(#memory-hills)" opacity=".88"/>
            <path d="M93 32 Q190 112 238 183 T319 344 T320 546" fill="none" stroke="#a38a61" strokeWidth="3" strokeDasharray="5 8" opacity=".75"/>
            <path d="M90 440 Q170 395 240 405 T405 430" fill="none" stroke="#9b7851" strokeWidth="2" strokeDasharray="3 7" opacity=".7"/>
            <path d="M146 198 Q225 246 305 258 T408 306" fill="none" stroke="#b49366" strokeWidth="2" strokeDasharray="4 7" opacity=".7"/>
            <path d="M457 190 q20 -13 37 0 q-16 19 -37 0 M481 209 q12 -9 25 0 q-10 13 -25 0" fill="none" stroke="#829b91" strokeWidth="1.4"/>
            <text x="90" y="72" className="memory-map-label">BẮC TÂY NGUYÊN</text>
            <text x="94" y="96" className="memory-map-sub-label">Đại ngàn · cao nguyên</text>
            <text x="76" y="605" className="memory-map-label">DẢI TRƯỜNG SƠN</text>
            <text x="474" y="574" className="memory-map-label memory-sea-label">BIỂN ĐÔNG</text>
            <text x="474" y="592" className="memory-map-sub-label memory-sea-label">Miền ký ức biển đảo</text>
            {MEMORY_AREAS.map((area, index) => {
              const count = allItems.filter((item) => assignMemoryArea(item).id === area.id).length
              const selected = activeArea.id === area.id
              return <g key={area.id} className={`memory-map-pin ${selected ? 'is-active' : ''}`} transform={`translate(${area.x} ${area.y})`} role="button" tabIndex="0" aria-label={`Chọn ${area.label}, ${count} hồ sơ`} onClick={() => setActiveArea(area)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setActiveArea(area) }}>
                <circle r={selected ? 23 : 18} className="memory-pin-halo"/>
                <circle r={selected ? 13 : 10} className="memory-pin-core" filter="url(#memory-pin-shadow)"/>
                <text x="0" y="4" textAnchor="middle" className="memory-pin-number">{count}</text>
                <text x="0" y={selected ? 41 : 35} textAnchor="middle" className="memory-pin-caption">{area.label}</text>
              </g>
            })}
            <g transform="translate(555 52)" className="memory-compass"><path d="M0 -20 L7 6 L0 1 L-7 6 Z"/><text x="0" y="22" textAnchor="middle">B</text></g>
          </svg>
          <div className="memory-map-stamp"><b>H–U</b><small>QUẢNG NGÃI<br/>DI SẢN SỐ</small></div>
        </div>
        <p className="memory-map-disclaimer">Lược đồ tương tác mang tính định vị theo cụm địa danh xuất hiện trong hồ sơ, không thay thế bản đồ hành chính hoặc tọa độ khảo sát.</p>
      </div>
      <aside className="memory-stories-panel">
        <div className="memory-panel-heading"><span>02 / CÂU CHUYỆN TẠI ĐÂY</span><strong>{activeArea.label}</strong><small>{visibleItems.length} hồ sơ được tìm thấy</small></div>
        <div className="memory-kind-filter">{['Tất cả', 'NV', 'SK', 'DT', 'VH'].map((kind) => <button type="button" key={kind} className={kindFilter === kind ? 'is-active' : ''} onClick={() => setKindFilter(kind)}>{kind === 'Tất cả' ? kind : kind}</button>)}</div>
        <div className="memory-story-list">
          {visibleItems.length ? visibleItems.slice(0, 8).map((item) => <button type="button" key={item.code} className="memory-story-card" onClick={() => onNavigate(`/ho-so/${item.code}`)}>
            <span className="memory-story-image">{item.image ? <img src={item.image} alt="" loading="lazy"/> : <span>H–U</span>}</span>
            <span className="memory-story-copy"><small>{item.code} · {item.colorGroup}</small><b>{item.name}</b><em>{item.role || item.kind}</em><i>MỞ HỒ SƠ ↗</i></span>
          </button>) : <div className="memory-story-empty">Chưa có hồ sơ thuộc nhóm này ở khu vực đang chọn.</div>}
        </div>
        <div className="memory-stories-foot"><span>ĐANG XEM</span><b>{activeArea.label.toLocaleUpperCase('vi')}</b></div>
      </aside>
    </section>
    <footer className="memory-map-footer"><span>HISTO-UNO · BẢN ĐỒ KÝ ỨC</span><span>DI SẢN LỊCH SỬ – VĂN HÓA QUẢNG NGÃI</span></footer>
  </main>
}

function LeaderboardPage({ onNavigate, account }) {
  const [rows, setRows] = useState([])
  const [allVisits, setAllVisits] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  async function load() {
    setLoading(true)
    setError('')
    try {
      const [leaderboard, statistics] = await Promise.all([fetchLeaderboard(), fetchSiteStatistics()])
      setRows(leaderboard)
      setAllVisits(statistics.total_visits || 0)
    } catch (exception) { setError(exception?.message || 'Chưa thể tải bảng xếp hạng.') }
    finally { setLoading(false) }
  }
  useEffect(() => {
    load()
    const refresh = () => load()
    window.addEventListener('histo-account-updated', refresh)
    return () => window.removeEventListener('histo-account-updated', refresh)
  }, [])
  const totalReads = rows.reduce((sum, row) => sum + Number(row.reading_count || 0), 0)
  const totalSolved = rows.reduce((sum, row) => sum + Number(row.solved_count || 0), 0)
  const medal = ['01', '02', '03']
  return <main className="leaderboard-page">
    <header className="collection-page-nav leaderboard-nav">
      <button type="button" onClick={() => onNavigate('/')}>← TRANG CHỦ</button>
      <span>HISTO-UNO / HÀNH TRÌNH KHÁM PHÁ</span>
      <nav><button type="button" onClick={() => onNavigate('/ban-do-ky-uc')}>BẢN ĐỒ KÝ ỨC</button><button type="button" onClick={() => onNavigate('/kho-nhan-vat')}>KHO NHÂN VẬT</button></nav>
      <AccountCorner account={account} onOpenAuth={() => window.dispatchEvent(new Event('histo-open-auth'))} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} />
    </header>
    <section className="leaderboard-hero">
      <span className="leaderboard-kicker">BẢNG GHI NHẬN HÀNH TRÌNH KHÁM PHÁ</span>
      <h1>Hành trình <i>khám phá.</i></h1>
      <p>Điểm được tích lũy từ việc đọc hồ sơ và hoàn thành thử thách kiến thức. Mỗi nội dung chỉ được ghi nhận một lần cho mỗi tài khoản.</p>
      <div className="leaderboard-stats"><div><b>{Number(allVisits).toLocaleString('vi-VN')}</b><span>LƯỢT TRUY CẬP ĐÃ GHI NHẬN</span></div><div><b>{totalReads.toLocaleString('vi-VN')}</b><span>HỒ SƠ ĐÃ ĐỌC</span></div><div><b>{totalSolved.toLocaleString('vi-VN')}</b><span>THỬ THÁCH HOÀN THÀNH</span></div></div>
    </section>
    <section className="leaderboard-content">
      <div className="leaderboard-section-heading"><div><span>01 / BẢNG XẾP HẠNG</span><h2>Những hành trình <i>nổi bật.</i></h2></div><button type="button" onClick={load}>↻ LÀM MỚI</button></div>
      {loading ? <div className="leaderboard-empty">Đang tải dữ liệu xếp hạng…</div> : error ? <div className="leaderboard-empty">{error}</div> : rows.length ? <>
        <div className="leaderboard-podium">
          {[1, 0, 2].map((rowIndex) => {
            const player = rows[rowIndex]
            if (!player) return <div className={`podium-place podium-empty podium-place-${rowIndex + 1}`} key={rowIndex}><span>—</span><b>Đang chờ người chơi</b></div>
            return <article className={`podium-place podium-place-${rowIndex + 1}`} key={player.user_id || player.id || player.nickname}>
              <span className="podium-medal">{rowIndex === 0 ? '✦' : rowIndex === 1 ? '✧' : '✧'}</span><div className="podium-avatar">{player.nickname?.slice(0, 1)?.toLocaleUpperCase('vi') || 'H'}</div><strong>{player.nickname}</strong><small>{player.score || 0} ĐIỂM</small><b>HẠNG {String(rowIndex + 1).padStart(2, '0')}</b>
            </article>
          })}
        </div>
        <div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th>HẠNG</th><th>NGƯỜI CHƠI</th><th>ĐIỂM</th><th>HỒ SƠ ĐỌC</th><th>THỬ THÁCH</th><th>LƯỢT TRUY CẬP</th></tr></thead><tbody>{rows.map((player, index) => <tr key={player.user_id || player.id || player.nickname} className={player.nickname === account?.nickname ? 'is-current-player' : ''}><td><span className="rank-number">{String(index + 1).padStart(2, '0')}</span></td><td><b>{player.nickname || 'Người chơi'}</b>{player.nickname === account?.nickname && <small> BẠN</small>}</td><td><strong className="rank-score">{Number(player.score || 0).toLocaleString('vi-VN')}</strong></td><td>{Number(player.reading_count || 0)}</td><td>{Number(player.solved_count || 0)}</td><td>{Number(player.visits || 0)}</td></tr>)}</tbody></table></div>
      </> : <div className="leaderboard-empty"><strong>Chưa có dữ liệu xếp hạng.</strong><p>Hãy mở một hồ sơ, dành thời gian đọc và hoàn thành thử thách để ghi dấu hành trình của bạn.</p><button type="button" onClick={() => onNavigate('/kho-nhan-vat')}>KHÁM PHÁ NHÂN VẬT ↗</button></div>}
      <p className="leaderboard-scoring-note"><b>Cách tính điểm:</b> Đọc một hồ sơ đủ thời gian và cuộn đến phần nội dung: +3 điểm. Trả lời đúng một thử thách: +10 điểm. Hoàn thành toàn bộ thử thách trong một hồ sơ: thưởng thêm +5 điểm. Lượt truy cập được thống kê riêng, không tự cộng điểm xếp hạng.</p>
      <p className="leaderboard-mode-note">{getLocalModeNote()}</p>
    </section>
    <footer className="memory-map-footer"><span>HISTO-UNO · LƯỢT TRUY CẬP</span><span>TRI THỨC ĐƯỢC TÍCH LŨY QUA MỖI LẦN KHÁM PHÁ</span></footer>
  </main>
}


const SITE_VISIT_BASELINE = 2179

function SiteVisitBadge() {
  const [total, setTotal] = useState(SITE_VISIT_BASELINE)
  useEffect(() => {
    let alive = true
    const load = () => fetchSiteStatistics().then((stats) => {
      if (alive) setTotal(SITE_VISIT_BASELINE + Number(stats?.total_visits || 0))
    }).catch(() => {
      if (alive) { try { setTotal(SITE_VISIT_BASELINE + Number(localStorage.getItem('histo-site-visits') || 0)) } catch {} }
    })
    load()
    window.addEventListener('histo-account-updated', load)
    return () => { alive = false; window.removeEventListener('histo-account-updated', load) }
  }, [])
  return <div className="site-visit-badge" aria-live="polite"><span className="site-visit-pulse" /> <span>LƯỢT TRUY CẬP</span><strong>{total.toLocaleString('vi-VN')}</strong></div>
}




const QR_WEEKLY_STATS = [
  { week: '1', period: '02/11–08/11/2026', tranKyPhong: 215, binhSon: 185, leQuyDon: 192, total: 592, activity: 'Khởi động, phổ biến luật Histo-UNO; quét thử nhóm Đỏ và Tím.' },
  { week: '2', period: '09/11–15/11/2026', tranKyPhong: 184, binhSon: 162, leQuyDon: 170, total: 516, activity: 'Thực hành nhóm Xanh lá, Xanh dương; làm Mini-Quiz.' },
  { week: '3', period: '16/11–22/11/2026', tranKyPhong: 228, binhSon: 196, leQuyDon: 210, total: 634, activity: 'Thi đấu chéo giữa các nhóm; giải mã hồ sơ nhân vật mở rộng.' },
  { week: '4', period: '23/11–29/11/2026', tranKyPhong: 158, binhSon: 134, leQuyDon: 145, total: 437, activity: 'Ôn tập, hệ thống hóa kiến thức và chuẩn bị Post-test.' },
]

const QR_TOP_FIVE = [
  { rank: 1, code: 'NV-15', name: 'Danh nhân Phạm Văn Đồng', color: 'Xanh lá', tone: 'green', visits: 442, rate: '20,3%', interest: 'Video tư liệu cuộc đời cách mạng và Mini-Quiz.' },
  { rank: 2, code: 'SK-07', name: 'Chiến thắng Vạn Tường', color: 'Xanh lá', tone: 'green', visits: 386, rate: '17,7%', interest: 'Sa bàn đồ họa 3D trận đánh và diễn biến tác chiến.' },
  { rank: 3, code: 'NV-02', name: 'Lãnh binh Trương Định', color: 'Đỏ', tone: 'red', visits: 325, rate: '14,9%', interest: 'Tiểu sử, trích dẫn, lược đồ căn cứ.' },
  { rank: 4, code: 'DT-04', name: 'Di tích Nhà ngục Kon Tum', color: 'Tím', tone: 'purple', visits: 298, rate: '13,7%', interest: 'Tư liệu đấu tranh của chiến sĩ cách mạng.' },
  { rank: 5, code: 'VH-03', name: 'Lễ hội Điện Trường Bà', color: 'Xanh dương', tone: 'blue', visits: 264, rate: '12,1%', interest: 'Phim tư liệu về tục thờ Bà Thiên Y A Na và giao thoa văn hóa Kinh–Cor.' },
]

function VisitAnalyticsPage() {
  const maxWeek = Math.max(...QR_WEEKLY_STATS.map(row => row.total))
  const [newAccountCount, setNewAccountCount] = useState(0)
  useEffect(() => {
    let active = true
    const refreshCount = async () => {
      try {
        const stats = await fetchSiteStatistics()
        if (active) setNewAccountCount(Number(stats?.new_account_registrations || 0))
      } catch {
        // Historical QR tables remain visible if the live counter is temporarily offline.
      }
    }
    refreshCount()
    const timer = window.setInterval(refreshCount, 15000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])
  const liveTotal = 2179 + newAccountCount
  return <main className="visit-analytics-page">
    <section className="visit-analytics-hero">
      <span className="visit-analytics-kicker">HISTO-UNO · DỮ LIỆU KHAI THÁC KHO HỒ SƠ SỐ</span>
      <h1>Dấu chân <i>khám phá.</i></h1>
      <p>Thống kê lượt truy cập QR trong quá trình thực nghiệm khai thác kho hồ sơ số.</p>
      <div className="visit-live-counter" aria-live="polite">
        <span className="visit-live-dot" />
        <span className="visit-live-label">LƯỢT TRUY CẬP GHI NHẬN</span>
        <strong>{liveTotal.toLocaleString('vi-VN')}</strong>
        <small>{cloudEnabled ? (newAccountCount ? `+${newAccountCount.toLocaleString('vi-VN')} tài khoản mới` : 'Đang chờ lượt đăng ký mới') : 'Bản thử: chỉ ghi nhận trên trình duyệt này'}</small>
      </div>
      <div className="visit-analytics-meta">
        <span><b>04</b> TUẦN THỰC NGHIỆM</span>
        <span><b>03</b> TRƯỜNG THPT</span>
        <span><b>300</b> HỌC SINH</span>
        <span><b>18</b> GIÁO VIÊN</span>
      </div>
      <a className="visit-hero-credit" href="https://special.nhandan.vn/tieng-db-den-dau-dong-bao-Thanh-Hoa-gop-phan-den-do/index.html" target="_blank" rel="noreferrer">Ảnh minh họa lịch sử: Báo Nhân Dân ↗</a>
    </section>

    <section className="visit-analytics-content">
      <div className="visit-summary-row">
        <article className="visit-summary-card visit-summary-main"><span>TỔNG LƯỢT QUÉT QR</span><strong>2.179</strong><small>Trong 04 tuần thực nghiệm · 02/11–29/11/2026</small></article>
        <article className="visit-summary-card"><span>TRƯỜNG THAM GIA</span><strong>03</strong><small>THPT Trần Kỳ Phong · Bình Sơn · Lê Quý Đôn</small></article>
        <article className="visit-summary-card"><span>HỒ SƠ TRONG TOP 5</span><strong>05</strong><small>Các hồ sơ được quét mã nhiều nhất</small></article>
      </div>

      <section className="visit-data-section">
        <div className="visit-section-heading">
          <div><span>01 / THỐNG KÊ THEO THỜI GIAN</span><h2>Lượt truy cập QR <i>theo tuần và theo trường.</i></h2></div>
          <p>04 tuần · 03 trường THPT</p>
        </div>
        <div className="visit-week-chart" aria-label="Biểu đồ tổng lượt quét QR theo tuần">
          {QR_WEEKLY_STATS.map(row => <div className="visit-week-bar-item" key={row.week}>
            <div className="visit-week-bar-value">{row.total.toLocaleString('vi-VN')}</div>
            <div className="visit-week-bar-track"><div className="visit-week-bar-fill" style={{height:`${row.total/maxWeek*100}%`}} /></div>
            <strong>Tuần {row.week}</strong><small>{row.period}</small>
          </div>)}
        </div>
        <div className="visit-table-wrap">
          <table className="visit-data-table visit-week-table">
            <thead><tr><th>Tuần</th><th>Thời gian</th><th>THPT Trần Kỳ Phong</th><th>THPT Bình Sơn</th><th>THPT Lê Quý Đôn</th><th>Tổng lượt quét</th><th>Hoạt động chính</th></tr></thead>
            <tbody>{QR_WEEKLY_STATS.map(row => <tr key={row.week}><td className="visit-week-number">{row.week}</td><td>{row.period}</td><td>{row.tranKyPhong}</td><td>{row.binhSon}</td><td>{row.leQuyDon}</td><td className="visit-number-strong">{row.total}</td><td className="visit-activity-cell">{row.activity}</td></tr>)}</tbody>
            <tfoot><tr><th colSpan="2">Tổng</th><th>785</th><th>677</th><th>717</th><th>2.179</th><td>04 tuần</td></tr></tfoot>
          </table>
        </div>
        <p className="visit-table-note">Trung bình 14,5 lượt truy cập sâu/hồ sơ di sản ngoài giờ trên mỗi HS nhóm TN (theo tài liệu).</p>
      </section>

      <section className="visit-data-section visit-top-section">
        <div className="visit-section-heading">
          <div><span>02 / MỨC ĐỘ QUAN TÂM</span><h2>Top 5 hồ sơ được <i>quét mã nhiều nhất.</i></h2></div>
          <p>Xếp hạng theo lượt truy cập</p>
        </div>
        <div className="visit-table-wrap">
          <table className="visit-data-table visit-top-table">
            <thead><tr><th>Hạng</th><th>Mã thẻ / Hồ sơ di sản</th><th>Nhóm màu</th><th>Lượt truy cập</th><th>Tỉ lệ</th><th>Nội dung học sinh quan tâm</th></tr></thead>
            <tbody>{QR_TOP_FIVE.map(row => <tr key={row.code}>
              <td><span className={`visit-rank visit-rank-${row.rank}`}>{String(row.rank).padStart(2,'0')}</span></td>
              <td><div className="visit-profile-cell"><strong>{row.code}</strong><span>{row.name}</span></div></td>
              <td><span className={`visit-color-tag is-${row.tone}`}>{row.color}</span></td>
              <td className="visit-number-strong">{row.visits}</td><td>{row.rate}</td><td className="visit-activity-cell">{row.interest}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <div className="visit-top-visual" aria-label="So sánh lượt truy cập của năm hồ sơ đứng đầu">
          {QR_TOP_FIVE.map(row => <div className="visit-top-visual-row" key={row.code}><div className="visit-top-visual-label"><strong>{row.code}</strong><span>{row.name}</span></div><div className="visit-top-visual-track"><i className={`is-${row.tone}`} style={{width:`${row.visits/442*100}%`}} /></div><b>{row.visits}</b></div>)}
        </div>
      </section>

    </section>
  </main>
}

function AccountPage({ account, onNavigate, onAuthSuccess, onSignOut }) {
  const [mode, setMode] = useState('login')
  const [nickname, setNickname] = useState(() => {
    try { return localStorage.getItem('histo-nickname') || '' } catch { return '' }
  })
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const avatarKey = account ? `histo-avatar-${account.user_id || account.id || account.nickname}` : ''
  const [avatar, setAvatar] = useState('')
  useEffect(() => {
    try { setAvatar(avatarKey ? localStorage.getItem(avatarKey) || '' : '') } catch { setAvatar('') }
  }, [avatarKey])

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa trùng khớp.')
      return
    }
    setBusy(true)
    try {
      const profile = mode === 'signup'
        ? await createPlayerAccount(nickname, password)
        : await loginPlayerAccount(nickname, password)
      localStorage.setItem('histo-nickname', profile.nickname)
      onAuthSuccess(profile, mode === 'signup')
    } catch (exception) {
      setError(exception?.message || 'Không thể hoàn tất tài khoản. Vui lòng thử lại.')
    } finally {
      setBusy(false)
    }
  }

  function uploadAvatar(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      window.alert('Vui lòng chọn một tệp hình ảnh.')
      event.target.value = ''
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      window.alert('Ảnh tối đa 8 MB. Hãy chọn ảnh nhỏ hơn.')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, 420 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        if (!context) return
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const result = canvas.toDataURL('image/jpeg', .84)
        try {
          localStorage.setItem(avatarKey, result)
          setAvatar(result)
        } catch {
          window.alert('Không thể lưu ảnh trên thiết bị. Hãy chọn ảnh nhỏ hơn.')
        }
      }
      image.onerror = () => window.alert('Không thể đọc ảnh này.')
      image.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  if (account) {
    return (
      <main className="account-page">
        <section className="account-page-shell account-page-profile">
          <div className="account-page-art">
            <span className="account-art-kicker">HISTO-UNO · HỒ SƠ NGƯỜI CHƠI</span>
            <h1>Hành trình<br/><i>của bạn.</i></h1>
            <p>Mỗi lần khám phá là một dấu mốc trong hành trình tìm hiểu lịch sử và di sản quê hương.</p>
            <span className="account-art-foot">CHẠM THẺ · QUÉT MÃ · KHÁM PHÁ DI SẢN</span>
          </div>
          <div className="account-page-content">
            <span className="account-page-eyebrow">TÀI KHOẢN HISTO-UNO</span>
            <div className="account-profile-top">
              <div className="account-profile-avatar">
                {avatar ? <img src={avatar} alt="Ảnh đại diện"/> : (account.nickname?.slice(0,1).toLocaleUpperCase('vi') || 'H')}
              </div>
              <div><h2>{account.nickname}</h2><p>Thành viên HISTO-UNO</p></div>
            </div>
            <label className="account-avatar-upload account-page-upload">
              ĐỔI ẢNH ĐẠI DIỆN
              <input type="file" accept="image/*" onChange={uploadAvatar} aria-label="Chọn ảnh đại diện"/>
            </label>
            <div className="account-page-stats">
              <div><strong>{Number(account.score || 0).toLocaleString('vi-VN')}</strong><span>ĐIỂM TÍCH LŨY</span></div>
              <div><strong>{Number(account.visits || 0).toLocaleString('vi-VN')}</strong><span>LƯỢT TRUY CẬP</span></div>
            </div>
            <div className="account-page-actions">
              <button type="button" onClick={() => onNavigate('/kham-pha')}>TIẾP TỤC KHÁM PHÁ ↗</button>
              <button type="button" className="account-page-secondary" onClick={onSignOut}>ĐĂNG XUẤT</button>
            </div>
            <button type="button" className="account-page-back" onClick={() => onNavigate('/')}>← TRỞ VỀ TRANG CHỦ</button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="account-page">
      <section className="account-page-shell">
        <div className="account-page-art">
          <span className="account-art-kicker">HISTO-UNO · KHO TƯ LIỆU SỐ</span>
          <h1>Mỗi nhân chứng<br/><i>là một trang sử sống.</i></h1>
          <p>Đăng nhập để lưu lại hành trình khám phá, thử thách và những dấu mốc bạn đã tìm hiểu.</p>
          <span className="account-art-foot">CHẠM THẺ · QUÉT MÃ · KHÁM PHÁ DI SẢN</span>
        </div>
        <div className="account-page-content">
          <span className="account-page-eyebrow">KHÔNG CẦN EMAIL · KHÔNG CẦN GOOGLE</span>
          <h2>{mode === 'login' ? <>Chào mừng <i>trở lại.</i></> : <>Tạo hồ sơ <i>người chơi.</i></>}</h2>
          <p className="account-page-description">{mode === 'login' ? 'Đăng nhập bằng nickname và mật khẩu đã đăng ký.' : 'Chọn nickname và mật khẩu để bắt đầu hành trình HISTO-UNO.'}</p>
          <form className="account-page-form" onSubmit={submit}>
            <label htmlFor="account-page-nickname">NICKNAME</label>
            <input id="account-page-nickname" value={nickname} onChange={event => setNickname(event.target.value)} placeholder="Nhập nickname của bạn" autoComplete="username" maxLength={24} required/>
            <label htmlFor="account-page-password">MẬT KHẨU</label>
            <input id="account-page-password" type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Nhập mật khẩu" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required/>
            {mode === 'signup' && <>
              <label htmlFor="account-page-confirm">NHẬP LẠI MẬT KHẨU</label>
              <input id="account-page-confirm" type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Xác nhận mật khẩu" autoComplete="new-password" required/>
            </>}
            {error && <p className="account-page-error" role="alert">{error}</p>}
            <button type="submit" disabled={busy}>{busy ? 'ĐANG XỬ LÝ…' : mode === 'login' ? 'ĐĂNG NHẬP ↗' : 'TẠO TÀI KHOẢN & VÀO WEBSITE ↗'}</button>
          </form>
          <p className="account-page-switch">
            {mode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}>
              {mode === 'login' ? 'Tạo tài khoản mới' : 'Đăng nhập'}
            </button>
          </p>
          <button type="button" className="account-page-back" onClick={() => onNavigate('/')}>← TRỞ VỀ TRANG CHỦ</button>
        </div>
      </section>
    </main>
  )
}

function GlobalSiteHeader({ account, onOpenAuth, onSignOut, onNavigate, pathname }) {
  const [search, setSearch] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const avatarKey = account ? `histo-avatar-${account.user_id || account.id || account.nickname}` : ''
  const [avatar, setAvatar] = useState('')
  useEffect(() => {
    try { setAvatar(avatarKey ? localStorage.getItem(avatarKey) || '' : '') } catch { setAvatar('') }
  }, [avatarKey])
  const items = [...redCardItems, ...colorDossierItems]
  const filteredItems = useMemo(() => {
    const keyword = normalizeText(search)
    if (!keyword) return []
    return items.filter((item) =>
      normalizeText(`${item.code} ${item.name} ${item.kind} ${item.role} ${item.badge}`).includes(keyword)
    ).slice(0, 6)
  }, [search])
  const links = [
    { label: 'Trang chủ', path: '/' },
    { label: 'Lịch sử Quảng Ngãi', path: '/kham-pha' },
    { label: 'Kho nhân vật', path: '/kho-nhan-vat' },
    { label: 'Kho di sản', path: '/kho-di-san' },
    { label: 'Kho lưu trữ', path: '/kho-luu-tru' },
    { label: 'Lượt truy cập', path: '/luot-truy-cap' },
    { label: 'Bản đồ ký ức', path: '/ban-do-ky-uc' },
    { label: 'Về dự án', path: '/#project' },
  ]
  const isActive = (path) => {
    const target = path.split('#')[0] || '/'
    if (target === '/') return pathname === '/'
    if (target === '/kho-nhan-vat' && /^\/ho-so\/NV-/.test(pathname)) return true
    if (target === '/kho-di-san' && /^\/ho-so\/(SK|DT|VH)-/.test(pathname)) return true
    return pathname === target || pathname.startsWith(`${target}/`)
  }
  return (
    <header className="topbar global-site-header">
      <div className="topbar-upper">
        <a className="brand" href="/" onClick={(event) => { event.preventDefault(); onNavigate('/') }} aria-label="HISTO-UNO - Trang chủ">
          <span className="brand-mark" aria-hidden="true">H</span>
          <span className="brand-copy">
            <strong>HISTO-UNO</strong>
            <small className="brand-tagline">Chạm thẻ – Quét mã – Khám phá di sản quê hương</small>
          </span>
        </a>
        <div className="topbar-utilities">
          <VersionUpdateControl />
          <button type="button" className="topbar-account global-account-link" onClick={() => onNavigate('/tai-khoan')} aria-label="Mở trang tài khoản">
            <span className={`global-account-icon ${avatar ? 'has-avatar' : ''}`}>
              {avatar ? <img src={avatar} alt="" /> : (account?.nickname ? account.nickname.slice(0,1).toLocaleUpperCase('vi') : '♙')}
            </span>
            <span className="global-account-label">Tài khoản</span>
          </button>
        </div>
      </div>
      <div className="topbar-lower">
        <nav className="main-nav" aria-label="Điều hướng chính">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.path}
              className={isActive(link.path) ? 'is-active' : ''}
              aria-current={isActive(link.path) ? 'page' : undefined}
              onClick={(event) => { event.preventDefault(); onNavigate(link.path) }}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="topbar-search-wrap">
          <form className="topbar-search" onSubmit={(event) => {
            event.preventDefault()
            setShowDropdown(false)
            if (filteredItems[0]) onNavigate(`/ho-so/${filteredItems[0].code}`)
            else onNavigate('/kham-pha')
          }}>
            <input
              value={search}
              onChange={(event) => { setSearch(event.target.value); setShowDropdown(true) }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => window.setTimeout(() => setShowDropdown(false), 150)}
              placeholder="Tìm hồ sơ..."
              aria-label="Tìm nhân vật hoặc mã thẻ"
            />
            {search && <button type="button" className="clear-search-btn" onClick={() => setSearch('')} aria-label="Xóa tìm kiếm">×</button>}
            <button type="submit" className="search-submit-btn" aria-label="Tìm kiếm">⌕</button>
          </form>
          {showDropdown && search.trim() !== '' && (
            <div className="search-dropdown">
              {filteredItems.length ? filteredItems.map((item) => (
                <button type="button" className="search-dropdown-item" key={item.code} onMouseDown={() => { setShowDropdown(false); setSearch(''); onNavigate(`/ho-so/${item.code}`) }}>
                  <span className="dd-code">{item.code}</span>
                  <span className="dd-name">{item.name}</span>
                  <span className="dd-group">{item.kind}</span>
                </button>
              )) : <p className="search-dropdown-empty">Không tìm thấy kết quả.</p>}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function App() {
  const [pathname, setPathname] = useState(window.location.pathname)
  const [account, setAccount] = useState(() => getInitialAccount())
  const [authOpen, setAuthOpen] = useState(() => !getInitialAccount())

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    let active = true
    restoreAccount().then((profile) => {
      if (!active) return
      setAccount(profile)
      setAuthOpen(!profile)
    }).catch(() => {
      if (active) { setAccount(null); setAuthOpen(true) }
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const openAuth = () => setAuthOpen(true)
    const refreshAccount = async () => {
      try { setAccount(await restoreAccount()) } catch { /* keep the cached profile visible */ }
    }
    const signOut = async () => {
      await signOutPlayer()
      setAccount(null)
      setAuthOpen(true)
    }
    window.addEventListener('histo-open-auth', openAuth)
    window.addEventListener('histo-account-updated', refreshAccount)
    window.addEventListener('histo-sign-out', signOut)
    return () => {
      window.removeEventListener('histo-open-auth', openAuth)
      window.removeEventListener('histo-account-updated', refreshAccount)
      window.removeEventListener('histo-sign-out', signOut)
    }
  }, [])

  function navigate(path) {
    const [target, hash] = path.split('#')
    const destination = target || window.location.pathname
    if (destination === '/tai-khoan') setAuthOpen(false)
    window.history.pushState({}, '', `${destination}${hash ? `#${hash}` : ''}`)
    setPathname(window.location.pathname)
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (hash) window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 60)
  }

  async function onAuthSuccess(profile, isNewAccount = false) {
    setAccount(profile)
    setAuthOpen(false)
    if (isNewAccount) {
      try {
        const updated = await recordNewAccountRegistration()
        if (updated) setAccount(updated)
      } catch {
        // Account creation succeeds even if live statistics are temporarily offline.
      }
    }
    notifyAccountUpdated()
  }

  const allItems = [...redCardItems, ...colorDossierItems]
  const matchedItem = allItems.find((entry) => pathname === `/ho-so/${entry.code}`)
  const vaultListMatch = pathname.match(/^\/kho-(nhan-vat|di-san)\/(danh-sach|sk|dt|vh|do|tim|xanh-la|xanh-duong)$/)
  const sharedProps = { account }

  let page
  if (pathname === '/tai-khoan') page = <AccountPage account={account} onNavigate={navigate} onAuthSuccess={onAuthSuccess} onSignOut={() => { window.dispatchEvent(new Event('histo-sign-out')); navigate('/') }} />
  else if (pathname === '/kho-luu-tru') page = <SavedChallengesPage onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/luot-truy-cap') page = <VisitAnalyticsPage />
  else if (pathname === '/mat-ma-di-san') page = <CodeBreakingPage onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/ban-do-ky-uc') page = <MemoryMapPage onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/kho-nhan-vat') page = <VaultLandingPage type="people" onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/kho-di-san') page = <VaultLandingPage type="heritage" onNavigate={navigate} {...sharedProps} />
  else if (vaultListMatch) page = <VaultListPage type={vaultListMatch[1] === 'nhan-vat' ? 'people' : 'heritage'} filter={vaultListMatch[2] === 'danh-sach' ? 'all' : vaultListMatch[2]} onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/bo-the/tim') page = <ColorSourceCollection color="TÍM" onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/bo-the/xanh-la') page = <ColorSourceCollection color="XANH LÁ" onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/bo-the/xanh-duong') page = <ColorSourceCollection color="XANH DƯƠNG" onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/bo-the/do') page = <RedCollectionPage onHome={() => navigate('/')} onOpenItem={(code) => navigate(`/ho-so/${code}`)} onNavigate={navigate} {...sharedProps} />
  else if (matchedItem) page = <RedDossierPage item={matchedItem} onHome={() => navigate('/')} onOpenSourceTab={() => navigate('/kham-pha')} onNavigate={navigate} {...sharedProps} />
  else if (pathname === '/kham-pha') page = <ArchiveHubPage onHome={() => navigate('/')} onNavigate={navigate} {...sharedProps} />
  else page = <HomePage onOpenItem={(code) => navigate(`/ho-so/${code}`)} onOpenSourceTab={() => navigate('/kham-pha')} onNavigate={navigate} onOpenAuth={() => setAuthOpen(true)} onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))} {...sharedProps} />

  return (
    <div className="histo-app-root">
      <GlobalSiteHeader
        account={account}
        onOpenAuth={() => setAuthOpen(true)}
        onSignOut={() => window.dispatchEvent(new Event('histo-sign-out'))}
        onNavigate={navigate}
        pathname={pathname}
      />
      {page}
      {authOpen && <AuthModal onSuccess={onAuthSuccess} />}
    </div>
  )
}

export default App
