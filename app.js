// ===== NGS 결산보고서 앱 =====
// (주)뉴진사이언스 결산 데이터 시각화 및 조회 시스템

(function() {
    'use strict';

    // ===== 상태 관리 =====
    const state = {
        currentView: 'dashboard',
        currentPeriod: 'yearly',    // 'all' | 'yearly' | 'quarterly' | 'monthly'
        selectedSubPeriod: String(new Date().getFullYear()),
        salesData: [],
        cardSalesData: [],
        purchaseData: [],
        extPurchaseData: [],
        extSalesData: [],
        nujenPurchaseData: [],
        nujenSalesData: [],
        extInvPurchaseData: [],
        extInvSalesData: [],
        extInvAddPurchaseData: [],
        extInvStockTab: 'all',          // 'all' | 'pre2026' | 'separate' | 'pre2027'
        extInvPurchaseFilter: 'all',    // 'all' | 'pre2026' | 'pre2027' | 'separate'
        ngsInvPurchaseData: [],
        ngsInvSalesData: [],
        ngsReportGranularity: 'yearly',  // 'yearly' | 'quarterly' | 'monthly'
        ngsReportYear: 'all',            // 'all' | '2026' | '2025' ...
        ngsReportBasis: 'supply',        // 'supply' | 'total'
        ngsStockStatusFilter: 'all',     // 'all' | 'in-stock' | 'low' | 'out'
        twistPurchaseData: [],
        twistSalesData: [],
        twistReportGranularity: 'yearly', // 'yearly' | 'quarterly' | 'monthly'
        twistReportYear: 'all',           // 'all' | '2026' | '2025' | '2024'
        twistReportBasis: 'supply',       // 'supply' | 'total'
        vatCardData: [],
        fixedLaborData: [],
        fixedOfficeData: [],
        fixedVendorData: [],
        fixedLaborPeople: [],
        fixedOfficeColumns: [],
        fixedVendorColumns: [],
        selectedLaborPerson: 'ALL',
        isVatAuthorized: sessionStorage.getItem('vat_authorized') === 'true',
        pendingView: null,
        charts: {}
    };

    const DEFAULT_FIXED_LABOR_PEOPLE = [
        { name: '김기환', role: '대표이사' },
        { name: '나혜원', role: '부장' },
        { name: '양유지', role: '매니저' }
    ];

    const DEFAULT_FIXED_OFFICE_COLUMNS = [
        { id: 'tax', label: '세금' },
        { id: 'phone', label: '법인핸드폰' },
        { id: 'avante', label: '아반테 렌탈' },
        { id: 'ray', label: '레이 할부' },
        { id: 'sosang', label: '소상공인 이자' },
        { id: 'ibk', label: '기업은행 이자' },
        { id: 'kibo', label: '기술보증 이자' },
        { id: 'credit', label: '신용대출 이자' }
    ];

    const DEFAULT_FIXED_VENDOR_COLUMNS = [
        { id: 'samsung', label: '삼성오에이프라자' },
        { id: 'sungjin', label: '성진정보텍' },
        { id: 'gwangmyung', label: '광명G타워' },
        { id: 'semukyoung', label: '기업세무회계경영' },
        { id: 'semu', label: '기업세무회계' },
        { id: 'ecount', label: '이카운트' },
        { id: 'bstech', label: '비에스테크광명(임대료)' },
        { id: 'chungho', label: '청호나이스' },
        { id: 'kt', label: '케이티' },
        { id: 'skt', label: '에스케이텔레콤' }
    ];

    const DEFAULT_FIXED_LABOR_DATA = [
        { month: '2026년 5월', items: [
            { name: '김기환', role: '대표이사', salary: 3351500, ins: 351500, card: 2154320 },
            { name: '나혜원', role: '부장', salary: 2296810, ins: 296810, card: 1763730 },
            { name: '양유지', role: '매니저', salary: 2833340, ins: 155760, card: 339640 }
        ]},
        { month: '2026년 4월', items: [
            { name: '김기환', role: '대표이사', salary: 3341560, ins: 349600, card: 1122250 },
            { name: '나혜원', role: '부장', salary: 2255700, ins: 451520, card: 1002360 },
            { name: '양유지', role: '매니저', salary: 2833340, ins: 57760, card: 419800 }
        ]},
        { month: '2026년 3월', items: [
            { name: '김기환', role: '대표이사', salary: 3341560, ins: 246190, card: 1591770 },
            { name: '나혜원', role: '부장', salary: 2255700, ins: 220400, card: 1058950 },
            { name: '양유지', role: '매니저', salary: 2833340, ins: 125640, card: 234420 }
        ]},
        { month: '2026년 2월', items: [
            { name: '김기환', role: '대표이사', salary: 3341560, ins: 246190, card: 1783050 },
            { name: '나혜원', role: '부장', salary: 2255700, ins: 220400, card: 1692600 },
            { name: '양유지', role: '매니저', salary: 2833340, ins: 125640, card: 307300 }
        ]},
        { month: '2026년 1월', items: [
            { name: '김기환', role: '대표이사', salary: 3341560, ins: 246190, card: 2245720 },
            { name: '나혜원', role: '부장', salary: 2255700, ins: 220400, card: 487300 },
            { name: '양유지', role: '매니저', salary: 2833340, ins: 125640, card: 346300 }
        ]}
    ];

    const DEFAULT_FIXED_OFFICE_DATA = [
        { month: '2026-06', tax: 0, phone: 0, avante: 0, ray: 0, sosang: 0, ibk: 0, kibo: 0, credit: 0 },
        { month: '2026-05', tax: 136640, phone: 111420, avante: 337000, ray: 267139, sosang: 206202, ibk: 352370, kibo: 320460, credit: 177174 },
        { month: '2026-04', tax: 4913250, phone: 111420, avante: 337000, ray: 267139, sosang: 206202, ibk: 352370, kibo: 320460, credit: 177174 },
        { month: '2026-03', tax: 136540, phone: 111420, avante: 337000, ray: 267139, sosang: 0, ibk: 352370, kibo: 320460, credit: 177174 },
        { month: '2026-02', tax: 16320, phone: 111420, avante: 337000, ray: 267139, sosang: 0, ibk: 354795, kibo: 324394, credit: 196157 },
        { month: '2026-01', tax: 146760, phone: 111420, avante: 337000, ray: 267139, sosang: 0, ibk: 354795, kibo: 324394, credit: 1152000 }
    ];

    const DEFAULT_FIXED_VENDOR_DATA = [
        { month: '2026-06', samsung: 0, sungjin: 0, gwangmyung: 0, semukyoung: 0, semu: 0, ecount: 0, bstech: 0, chungho: 0, kt: 0, skt: 0 },
        { month: '2026-05', samsung: 110000, sungjin: 15730, gwangmyung: 281210, semukyoung: 0, semu: 0, ecount: 44000, bstech: 1100000, chungho: 45900, kt: 43936, skt: 0 },
        { month: '2026-04', samsung: 110000, sungjin: 15730, gwangmyung: 333020, semukyoung: 0, semu: 165000, ecount: 44000, bstech: 1100000, chungho: 45900, kt: 42768, skt: 22000 },
        { month: '2026-03', samsung: 110000, sungjin: 15730, gwangmyung: 377860, semukyoung: 2200000, semu: 132000, ecount: 44000, bstech: 1100000, chungho: 45900, kt: 43599, skt: 22000 },
        { month: '2026-02', samsung: 110000, sungjin: 15730, gwangmyung: 430680, semukyoung: 0, semu: 132000, ecount: 44000, bstech: 1100000, chungho: 45900, kt: 43953, skt: 22000 },
        { month: '2026-01', samsung: 110000, sungjin: 15730, gwangmyung: 393990, semukyoung: 0, semu: 132000, ecount: 44000, bstech: 1100000, chungho: 45900, kt: 44785, skt: 22000 }
    ];

    const DEFAULT_VAT_CARD_DATA = [
        { month: '2026-01', dedCount: 21, dedSupply: 244097, dedTax: 24403, dedTotal: 268500, totCount: 116, totSupply: 3689117, totTax: 341133, totTotal: 4030250 },
        { month: '2026-02', dedCount: 11, dedSupply: 830275, dedTax: 83025, dedTotal: 913300, totCount: 81, totSupply: 2644540, totTax: 240600, totTotal: 2885140 },
        { month: '2026-03', dedCount: 8, dedSupply: 131457, dedTax: 13143, dedTotal: 144600, totCount: 105, totSupply: 2214410, totTax: 205840, totTotal: 2420250 },
        { month: '2026-04', dedCount: 16, dedSupply: 520729, dedTax: 52071, dedTotal: 572800, totCount: 131, totSupply: 4093245, totTax: 275505, totTotal: 4368750 },
        { month: '2026-05', dedCount: 11, dedSupply: 247356, dedTax: 24734, dedTotal: 272090, totCount: 106, totSupply: 2954198, totTax: 271936, totTotal: 3226134 },
        { month: '2026-06', dedCount: 0, dedSupply: 0, dedTax: 0, dedTotal: 0, totCount: 0, totSupply: 3837825, totTax: 383782, totTotal: 4221607 },
        { month: '2026-07', dedCount: 0, dedSupply: 3831600, dedTax: 383160, dedTotal: 4214760, totCount: 0, totSupply: 3831600, totTax: 383160, totTotal: 4214760 },
        { month: '2026-08', dedCount: 0, dedSupply: 2816485, dedTax: 281648, dedTotal: 3098134, totCount: 0, totSupply: 2816485, totTax: 281648, totTotal: 3098134 },
        { month: '2026-09', dedCount: 0, dedSupply: 1724927, dedTax: 172493, dedTotal: 1897420, totCount: 0, totSupply: 1724927, totTax: 172493, totTotal: 1897420 }
    ];

    const EXT_CATEGORIES = [
        { id: 'starter_192', code: 'EXT1000S', name: 'ExT Starter Pack (192 rxn)', spec: '192 reactions [set]', initQty: 0, initAmount: 0, unitPrice: 8500000 },
        { id: 'starter_96', code: 'EXT1000S(Demo)', name: 'ExT Starter Pack (96 rxn)', spec: '96 reactions [set]', initQty: 0, initAmount: 0, unitPrice: 7225000 },
        { id: 'kit_10_25', code: 'EXT1025K', name: 'ExT 10 ul Kit (25 rxn)', spec: '25 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 420000 },
        { id: 'kit_100_25', code: 'EXT10025K', name: 'ExT 100 ul Kit (25 rxn)', spec: '25 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 420000 },
        { id: 'kit_10_96', code: 'EXT1096K', name: 'ExT 10 ul Kit (96 rxn)', spec: '96 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 1250000 },
        { id: 'kit_100_96', code: 'EXT10096K', name: 'ExT 100 ul Kit (96 rxn)', spec: '96 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 1250000 },
        { id: 'tube', code: 'EXT50T', name: 'ExTransfection Tube', spec: 'EXT50T', initQty: 0, initAmount: 0, unitPrice: 280000 }
    ];

    const NUJEN_CATEGORIES = [
        { id: 'ngs_sep_10', code: 'NGS-SEP-10', name: 'NuGen Serological pipette, Stretching, 10ml', spec: '200 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 30000 },
        { id: 'ngs_sep_100', code: 'NGS-SEP-100', name: 'NuGen Serological pipette, Welding, 100ml', spec: '40 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 59500 },
        { id: 'ngs_sep_50', code: 'NGS-SEP-50', name: 'NuGen Serological pipette, Welding, 50ml', spec: '75 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 49000 },
        { id: 'ngs_sep_25', code: 'NGS-SEP-25', name: 'NuGen Serological pipette, Welding, 25ml', spec: '100 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 28000 },
        { id: 'ngs_sep_5', code: 'NGS-SEP-5', name: 'NuGen Serological pipette, Stretching, 5ml', spec: '200 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 30000 },
        { id: 'ng_stag_1250_rts_er', code: 'NG-STAG-1250-RTS-ER', name: 'NuGen AG Tip, Empty rack, 1250ul', spec: '10 racks/Pack, 5 Packs/Case', initQty: 0, initAmount: 0, unitPrice: 2500 },
        { id: 'ng_stag_200_trs_er', code: 'NG-STAG-200-TRS-ER', name: 'NuGen AG Tip, Empty rack, 200ul', spec: '10 racks/Pack, 5 Packs/Case', initQty: 0, initAmount: 0, unitPrice: 2000 },
        { id: 'ng_stag_10_rts_er', code: 'NG-STAG-10-RTS-ER', name: 'NuGen AG Tip, Empty rack, 10ul', spec: '10 racks/Pack, 5 Packs/Case', initQty: 0, initAmount: 0, unitPrice: 2000 },
        { id: 'ng_stag_1250_rs', code: 'NG-STAG-1250-RS', name: 'NuGen AG Tip, 1250ul, Nature, Racked', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 3200 },
        { id: 'ng_stag_200_rs', code: 'NG-STAG-200-RS', name: 'NuGen AG Tip, 200ul, Yellow, Racked', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 2800 },
        { id: 'ng_stag_10l_rs', code: 'NG-STAG-10L-RS', name: 'NuGen AG Tip, 10ul, Extra Long, Nature', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 2800 },
        { id: 'ng_stag_10_rs', code: 'NG-STAG-10-RS', name: 'NuGen AG Tip, 10ul, Nature, Racked', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 2800 },
        { id: 'ng_stag_1250_rts', code: 'NG-STAG-1250-RTS', name: 'NuGen AG Refill Tip, 1250ul, Nature', spec: '480 Tips/Pack, 10 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 12500 },
        { id: 'ng_stag_200_rts', code: 'NG-STAG-200-RTS', name: 'NuGen AG Refill Tip, 200ul, Yellow', spec: '960 Tips/Pack, 10 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 16000 },
        { id: 'ng_stag_10_rts', code: 'NG-STAG-10-RTS', name: 'NuGen AG Refill Tip, 10ul, Nature', spec: '960 Tips/Pack, 10 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 16000 },
        { id: 'ng_ct_3050_s', code: 'NG-CT-3050-S', name: 'NuGen 50ml Centrifuge Tube, Sterile', spec: '25 PCS/Bag, 500PCS/Box', initQty: 0, initAmount: 0, unitPrice: 60000 },
        { id: 'ng_ct_3015_s', code: 'NG-CT-3015-S', name: 'NuGen 15ml Centrifuge Tube, Sterile', spec: '25 PCS/Bag, 500PCS/Box', initQty: 0, initAmount: 0, unitPrice: 44800 }
    ];

    // ===== CSV 파싱 =====
    function parseCSVTextIntoLines(text) {
        const lines = [];
        let currentLine = '';
        let inQuotes = false;
        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (ch === '"') {
                inQuotes = !inQuotes;
                currentLine += ch;
            } else if (ch === '\n' && !inQuotes) {
                lines.push(currentLine);
                currentLine = '';
            } else if (ch === '\r') {
                if (inQuotes) {
                    currentLine += ch;
                }
            } else {
                currentLine += ch;
            }
        }
        if (currentLine) {
            lines.push(currentLine);
        }
        return lines.filter(l => l.trim());
    }

    function parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        const delimiter = (line.includes('\t') && (!line.includes(',') || line.split('\t').length > line.split(',').length)) ? '\t' : ',';

        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (ch === delimiter && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else if (ch === '\r') {
                continue;
            } else {
                current += ch;
            }
        }
        result.push(current.trim());
        return result;
    }

    function parseCSV(text, skipRows = 1) {
        const lines = parseCSVTextIntoLines(text);
        const headers = parseCSVLine(lines[skipRows - 1]);
        const data = [];
        for (let i = skipRows; i < lines.length; i++) {
            const values = parseCSVLine(lines[i]);
            if (values.length > 1 && values[0]) {
                const row = {};
                headers.forEach((h, idx) => {
                    row[h] = values[idx] || '';
                });
                data.push(row);
            }
        }
        return data;
    }

    function parseAmount(str) {
        if (!str) return 0;
        const cleaned = str.replace(/[,\s]/g, '');
        return parseInt(cleaned, 10) || 0;
    }

    // ===== ExT 제품 코드 표준화 =====
    function normalizeExtCode(code) {
        if (!code) return '';
        let clean = code.replace(/[\s\r\n]+/g, '').toUpperCase();
        if (clean === 'EXT-10025K(지역)' || clean === 'EXT-10025K' || clean === 'EXT10025K(할증)' || clean === 'EXT10025K') {
            return 'EXT10025K';
        }
        if (clean === 'EXT-10096K(지역)' || clean === 'EXT-10096K' || clean === 'EXT10096K(할증)' || clean === 'EXT10096K') {
            return 'EXT10096K';
        }
        if (clean === 'EXT-1096K' || clean === 'EXT1096K(할증)' || clean === 'EXT1096K') {
            return 'EXT1096K';
        }
        if (clean === 'EXT-1025K' || clean === 'EXT1025K(할증)' || clean === 'EXT1025K') {
            return 'EXT1025K';
        }
        if (clean === 'EXT1001S' || clean === 'EXT1000S') {
            return 'EXT1000S';
        }
        if (clean === 'DEMO_VERSION' || clean === 'DEMOVERSION' || clean === 'EXT1000S(DEMO)') {
            return 'EXT1000S(Demo)';
        }
        return clean;
    }

    // ===== EXT 재고관리 - 판매현황 CSV 파싱 (헤더 기반 유연한 매핑) =====
    function parseExtInvSalesCSV(text) {
        if (!text) return [];
        const lines = parseCSVTextIntoLines(text);
        let headerRowIdx = -1;
        let headers = [];
        for (let r = 0; r < Math.min(lines.length, 10); r++) {
            const parsed = parseCSVLine(lines[r]);
            const joined = parsed.join(',').replace(/\ufeff/g, '');
            const hasMultiHeaders =
                (joined.includes('일자') && (joined.includes('거래처') || joined.includes('품목') || joined.includes('수량'))) ||
                (joined.includes('품목코드') && joined.includes('수량'));
            if (hasMultiHeaders) {
                headerRowIdx = r;
                headers = parsed.map(h => (h || '').trim().replace(/^\ufeff/, ''));
                break;
            }
        }
        if (headerRowIdx === -1) {
            for (let r = 0; r < Math.min(lines.length, 5); r++) {
                const parsed = parseCSVLine(lines[r]);
                const joined = parsed.join(',').replace(/\ufeff/g, '');
                if (joined.includes('일자') || joined.includes('품목코드') || joined.includes('거래처') || joined.includes('합계')) {
                    headerRowIdx = r;
                    headers = parsed.map(h => (h || '').trim().replace(/^\ufeff/, ''));
                    break;
                }
            }
        }

        let dateIdx = -1, buyerIdx = -1, codeIdx = -1, nameIdx = -1, qtyIdx = -1;
        let unitPriceIdx = -1, supplyIdx = -1, taxIdx = -1, totalIdx = -1, purchaseGroupIdx = -1;

        if (headerRowIdx !== -1) {
            headers.forEach((h, idx) => {
                if (h.includes('일자')) dateIdx = idx;
                else if (h.includes('거래처')) buyerIdx = idx;
                else if (h.includes('코드')) codeIdx = idx;
                else if (h.includes('품목명') || h.includes('규격')) nameIdx = idx;
                else if (h.includes('수량')) qtyIdx = idx;
                else if (h.includes('매입구분')) purchaseGroupIdx = idx;
                else if (h.includes('단가')) unitPriceIdx = idx;
                else if (h.includes('공급가')) supplyIdx = idx;
                else if (h.includes('부가세') || h.includes('세액')) taxIdx = idx;
                else if (h.includes('합계') || h.includes('총액') || h.includes('총금액')) totalIdx = idx;
            });
        }

        const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 0;
        const items = [];

        for (let i = startRow; i < lines.length; i++) {
            const v = parseCSVLine(lines[i]);
            if (!v || v.length === 0) continue;
            const firstVal = (v[0] || '').trim().replace(/^\ufeff/, '');
            if (!firstVal || firstVal.startsWith('총합계') || firstVal.startsWith('총계') || firstVal.startsWith('합계')) continue;

            const rawDate = String((dateIdx !== -1 ? v[dateIdx] : v[0]) || '').trim().replace(/^\ufeff/, '');
            if (!rawDate) continue;

            const buyer = String((buyerIdx !== -1 ? v[buyerIdx] : v[1]) || '').trim();
            const name = String((nameIdx !== -1 ? v[nameIdx] : v[3]) || '').trim();

            const rawCode = codeIdx !== -1 ? v[codeIdx] : v[2];
            let code = normalizeExtCode(rawCode);
            if (!code && (name.includes('데모') || name.toLowerCase().includes('demo'))) {
                code = 'EXT1000S(Demo)';
            }
            if (!code || code === 'AA' || code === 'A') continue;

            // EXT 품목 필터링: 비EXT 품목 완전 제외
            const normClean = (code || '').toUpperCase().replace(/[\s\-_]/g, '');
            const rawNameLower = (name || '').toLowerCase();
            const isExt = normClean.startsWith('EXT') || 
                          normClean.includes('EXT') || 
                          normClean.includes('DEMO') || 
                          rawNameLower.includes('extransfection') || 
                          rawNameLower.includes('starter pack') || 
                          (typeof classifyExtProduct === 'function' && classifyExtProduct(code, rawNameLower) !== null);
            if (!isExt) continue;
            const rawQty = parseInt(String(qtyIdx !== -1 ? v[qtyIdx] : v[4] || '').replace(/[,\s]/g, ''), 10) || 0;
            const purchaseGroup = purchaseGroupIdx !== -1 ? String(v[purchaseGroupIdx] || '').trim() : '';
            // 일괄청구(외 2종) 행은 매출액만 반영하고 실물 출고수량 중복 차감 방지
            const qty = (name.includes('외 2종') && purchaseGroupIdx === -1) ? 0 : rawQty;

            let supplyAmount = supplyIdx !== -1 ? parseAmount(v[supplyIdx]) : 0;
            let taxAmount = taxIdx !== -1 ? parseAmount(v[taxIdx]) : 0;
            let totalAmount = totalIdx !== -1 ? parseAmount(v[totalIdx]) : 0;
            let unitPrice = unitPriceIdx !== -1 ? parseAmount(v[unitPriceIdx]) : 0;

            if (totalIdx === -1) {
                if (v.length >= 9) {
                    unitPrice = parseAmount(v[5]);
                    supplyAmount = parseAmount(v[6]);
                    taxAmount = parseAmount(v[7]);
                    totalAmount = parseAmount(v[8]);
                } else if (v.length >= 8) {
                    totalAmount = parseAmount(v[5]);
                    supplyAmount = parseAmount(v[6]);
                    taxAmount = parseAmount(v[7]);
                }
            }

            if (!totalAmount && (supplyAmount || taxAmount)) {
                totalAmount = supplyAmount + taxAmount;
            } else if (totalAmount && !supplyAmount && !taxAmount) {
                supplyAmount = Math.round(totalAmount / 1.1);
                taxAmount = totalAmount - supplyAmount;
            }

            if (!unitPrice && qty > 0) {
                if (supplyAmount > 0) {
                    unitPrice = Math.round(supplyAmount / qty);
                } else if (totalAmount > 0) {
                    unitPrice = Math.round(totalAmount / qty);
                }
            }

            if (qty === 0 && supplyAmount === 0 && taxAmount === 0 && totalAmount === 0) continue;

            items.push({
                dateNo: rawDate,
                buyer,
                code,
                name,
                qty,
                unitPrice,
                supplyAmount,
                taxAmount,
                totalAmount,
                purchaseGroup
            });
        }

        return items;
    }

    // ===== EXT 재고관리 매입현황(나노엔텍 선매입) 파서 =====
    function parseExtInvAddPurchaseCSV(text) {
        if (!text) return [];
        const lines = parseCSVTextIntoLines(text);
        if (lines.length < 2) return [];

        let headerRowIdx = -1;
        let headers = [];
        for (let r = 0; r < Math.min(lines.length, 6); r++) {
            const parsed = parseCSVLine(lines[r]);
            const joined = parsed.join(',').replace(/\ufeff/g, '');
            if (joined.includes('일자') && (joined.includes('품목코드') || joined.includes('코드') || joined.includes('수량'))) {
                headerRowIdx = r;
                headers = parsed.map(h => (h || '').trim().replace(/^\ufeff/, ''));
                break;
            }
        }

        let dateIdx = -1, categoryIdx = -1, specIdx = -1, codeIdx = -1, nameIdx = -1, qtyIdx = -1;
        let unitPriceIdx = -1, supplyIdx = -1, taxIdx = -1, totalIdx = -1;

        if (headerRowIdx !== -1) {
            headers.forEach((h, idx) => {
                if (h.includes('일자')) dateIdx = idx;
                else if (h === '구분') categoryIdx = idx;
                else if (h === '사양') specIdx = idx;
                else if (h.includes('코드')) codeIdx = idx;
                else if (h.includes('품목명') || h.includes('규격')) nameIdx = idx;
                else if (h.includes('수량')) qtyIdx = idx;
                else if (h.includes('단가')) unitPriceIdx = idx;
                else if (h.includes('공급가')) supplyIdx = idx;
                else if (h.includes('부가세') || h.includes('세액')) taxIdx = idx;
                else if (h.includes('합계') || h.includes('총액') || h.includes('총금액')) totalIdx = idx;
            });
        }

        const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 1;
        const items = [];

        for (let i = startRow; i < lines.length; i++) {
            const v = parseCSVLine(lines[i]);
            if (!v || v.length === 0) continue;
            const firstVal = (v[0] || '').trim().replace(/^\ufeff/, '');
            if (!firstVal || firstVal.startsWith('총합계') || firstVal.startsWith('총계') || firstVal.startsWith('합계') || firstVal.startsWith('회사명')) continue;

            const rawDate = (dateIdx !== -1 ? v[dateIdx] : v[0] || '').trim().replace(/^\ufeff/, '');
            if (!rawDate || !/^\d{4}[/-]\d{1,2}[/-]\d{1,2}/.test(rawDate)) continue;
            if (rawDate.includes('오전') || rawDate.includes('오후')) continue;

            const rawCode = (codeIdx !== -1 ? v[codeIdx] : v[1] || '').trim();
            const upperCode = rawCode.toUpperCase();
            if (!rawCode || upperCode === 'AA' || upperCode === 'A') continue;

            const category = categoryIdx !== -1 ? (v[categoryIdx] || '').trim() : '';
            const spec = specIdx !== -1 ? (v[specIdx] || '').trim() : '';
            const name = (nameIdx !== -1 ? v[nameIdx] : v[2] || '').trim();
            const qty = parseInt(String(qtyIdx !== -1 ? v[qtyIdx] : v[3] || '0').replace(/,/g, ''), 10) || 0;
            let supplyAmount = supplyIdx !== -1 ? parseAmount(v[supplyIdx]) : parseAmount(v[5]);
            let taxAmount = taxIdx !== -1 ? parseAmount(v[taxIdx]) : parseAmount(v[6]);
            let totalAmount = totalIdx !== -1 ? parseAmount(v[totalIdx]) : parseAmount(v[7]);
            let unitPrice = unitPriceIdx !== -1 ? parseAmount(v[unitPriceIdx]) : parseAmount(v[4]);

            if (!totalAmount && (supplyAmount || taxAmount)) {
                totalAmount = supplyAmount + taxAmount;
            }
            if (!unitPrice && qty > 0 && supplyAmount > 0) {
                unitPrice = Math.round(supplyAmount / qty);
            }

            items.push({
                dateNo: rawDate,
                category,
                spec,
                code: rawCode,
                name,
                qty,
                unitPrice,
                supplyAmount,
                taxAmount,
                totalAmount: totalAmount || (supplyAmount + taxAmount)
            });
        }
        return items;
    }

    // ===== NGS 재고관리 - 최신일자 내림차순 정렬 =====
    function getNgsSortKey(item) {
        const raw = String((item && (item.dateNo || item.date)) || '').trim();
        const m = raw.match(/(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:\s*[-#]\s*(\d+))?/);
        if (!m) return { dateNum: 0, seq: 0, raw };
        const dateNum = parseInt(m[1], 10) * 10000 + parseInt(m[2], 10) * 100 + parseInt(m[3], 10);
        const seq = m[4] ? parseInt(m[4], 10) : 0;
        return { dateNum, seq, raw };
    }

    function compareNgsDateDesc(a, b) {
        const ka = getNgsSortKey(a);
        const kb = getNgsSortKey(b);
        if (kb.dateNum !== ka.dateNum) return kb.dateNum - ka.dateNum;
        if (kb.seq !== ka.seq) return kb.seq - ka.seq;
        return kb.raw.localeCompare(ka.raw);
    }

    // ===== NGS 재고관리 - 매입 CSV 파싱 =====
    function parseNgsInvPurchaseCSV(text) {
        if (!text) return [];
        const lines = parseCSVTextIntoLines(text);
        let headerRowIdx = -1;
        for (let r = 0; r < Math.min(lines.length, 6); r++) {
            const cols = parseCSVLine(lines[r]);
            const joined = cols.join(',');
            if (joined.includes('일자') && (joined.includes('품목코드') || joined.includes('공급가'))) {
                headerRowIdx = r;
                break;
            }
        }

        let dateIdx = 0, supplierIdx = 1, clientIdx = 2, specIdx = 3, codeIdx = 4, nameIdx = 5;
        let qtyIdx = 6, priceIdx = 7, supplyIdx = 8, taxIdx = 9, totalIdx = 10;

        if (headerRowIdx !== -1) {
            const headers = parseCSVLine(lines[headerRowIdx]).map(h => h.trim().replace(/^\ufeff/, ''));
            dateIdx = -1; supplierIdx = -1; clientIdx = -1; specIdx = -1; codeIdx = -1; nameIdx = -1;
            qtyIdx = -1; priceIdx = -1; supplyIdx = -1; taxIdx = -1; totalIdx = -1;
            headers.forEach((h, idx) => {
                if (h.includes('일자')) dateIdx = idx;
                else if (h.includes('구매처') || h.includes('공급처')) supplierIdx = idx;
                else if (h.includes('납품처')) clientIdx = idx;
                else if (h === '사양' || h.includes('구분')) specIdx = idx;
                else if (h.includes('품목코드') || h.includes('코드')) codeIdx = idx;
                else if (h.includes('품목명') || h.includes('규격')) nameIdx = idx;
                else if (h.includes('수량')) qtyIdx = idx;
                else if (h.includes('단가')) priceIdx = idx;
                else if (h.includes('공급가')) supplyIdx = idx;
                else if (h.includes('부가세') || h.includes('세액')) taxIdx = idx;
                else if (h.includes('합계') || h.includes('총액')) totalIdx = idx;
            });
            if (dateIdx === -1) dateIdx = 0;
            if (supplierIdx === -1) supplierIdx = 1;
            if (clientIdx === -1) clientIdx = 2;
            if (specIdx === -1) specIdx = 3;
            if (codeIdx === -1) codeIdx = 4;
            if (nameIdx === -1) nameIdx = 5;
            if (qtyIdx === -1) qtyIdx = 6;
            if (priceIdx === -1) priceIdx = 7;
            if (supplyIdx === -1) supplyIdx = 8;
            if (taxIdx === -1) taxIdx = 9;
            if (totalIdx === -1) totalIdx = 10;
        }

        const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 2;
        const items = [];
        for (let i = startRow; i < lines.length; i++) {
            const v = parseCSVLine(lines[i]);
            if (!v || v.length < 6) continue;
            const rawDate = (v[dateIdx] || '').trim().replace(/^\ufeff/, '');
            if (!rawDate || rawDate.startsWith('합계') || rawDate.startsWith('총계') || rawDate.startsWith('총합계')) continue;
            const dateMatch = rawDate.match(/^(\d{4})[/-](\d{2})[/-](\d{2})/);
            if (!dateMatch) continue;

            const normDate = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
            const code = (v[codeIdx] || '').trim();
            const name = (v[nameIdx] || '').trim();
            const qty = parseInt(String(v[qtyIdx] || '0').replace(/,/g, ''), 10) || 0;
            const unitPrice = parseAmount(v[priceIdx]);
            let supplyAmount = parseAmount(v[supplyIdx]);
            let taxAmount = parseAmount(v[taxIdx]);
            let totalAmount = parseAmount(v[totalIdx]);
            if (!totalAmount && (supplyAmount || taxAmount)) totalAmount = supplyAmount + taxAmount;
            if (!supplyAmount && totalAmount) {
                supplyAmount = Math.round(totalAmount / 1.1);
                taxAmount = totalAmount - supplyAmount;
            }

            items.push({
                dateNo: rawDate,
                date: normDate,
                year: dateMatch[1],
                month: `${dateMatch[1]}-${dateMatch[2]}`,
                quarter: `${dateMatch[1]}-Q${Math.ceil(parseInt(dateMatch[2], 10) / 3)}`,
                supplier: (v[supplierIdx] || '').trim(),
                client: (v[clientIdx] || '').trim(),
                spec: (v[specIdx] || '').trim(),
                code,
                name,
                qty,
                unitPrice: unitPrice || (qty > 0 ? Math.round(supplyAmount / qty) : 0),
                supplyAmount,
                taxAmount,
                totalAmount
            });
        }
        return items;
    }

    // ===== NGS 재고관리 - 판매 CSV 파싱 =====
    function parseNgsInvSalesCSV(text) {
        if (!text) return [];
        const lines = parseCSVTextIntoLines(text);
        let headerRowIdx = -1;
        for (let r = 0; r < Math.min(lines.length, 6); r++) {
            const cols = parseCSVLine(lines[r]);
            const joined = cols.join(',');
            if (joined.includes('일자') && (joined.includes('거래처') || joined.includes('품목코드'))) {
                headerRowIdx = r;
                break;
            }
        }

        let dateIdx = 0, buyerIdx = 1, qtyIdx = 2, priceIdx = 3, supplyIdx = 4, taxIdx = 5, totalIdx = 6, codeIdx = 7, nameIdx = 8;
        if (headerRowIdx !== -1) {
            const headers = parseCSVLine(lines[headerRowIdx]).map(h => h.trim().replace(/^\ufeff/, ''));
            dateIdx = -1; buyerIdx = -1; qtyIdx = -1; priceIdx = -1; supplyIdx = -1; taxIdx = -1; totalIdx = -1; codeIdx = -1; nameIdx = -1;
            headers.forEach((h, idx) => {
                if (h.includes('일자')) dateIdx = idx;
                else if (h.includes('거래처')) buyerIdx = idx;
                else if (h.includes('수량')) qtyIdx = idx;
                else if (h.includes('단가')) priceIdx = idx;
                else if (h.includes('공급가')) supplyIdx = idx;
                else if (h.includes('부가세') || h.includes('세액')) taxIdx = idx;
                else if (h.includes('합계') || h.includes('총액')) totalIdx = idx;
                else if (h.includes('품목코드') || h.includes('코드')) codeIdx = idx;
                else if (h.includes('품목명') || h.includes('규격')) nameIdx = idx;
            });
            if (dateIdx === -1) dateIdx = 0;
            if (buyerIdx === -1) buyerIdx = 1;
            if (qtyIdx === -1) qtyIdx = 2;
            if (priceIdx === -1) priceIdx = 3;
            if (supplyIdx === -1) supplyIdx = 4;
            if (taxIdx === -1) taxIdx = 5;
            if (totalIdx === -1) totalIdx = 6;
            if (codeIdx === -1) codeIdx = 7;
            if (nameIdx === -1) nameIdx = 8;
        }

        const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 2;
        const items = [];
        for (let i = startRow; i < lines.length; i++) {
            const v = parseCSVLine(lines[i]);
            if (!v || v.length < 6) continue;
            const rawDate = (v[dateIdx] || '').trim().replace(/^\ufeff/, '');
            if (!rawDate || rawDate.startsWith('합계') || rawDate.startsWith('총계') || rawDate.startsWith('총합계')) continue;
            const dateMatch = rawDate.match(/^(\d{4})[/-](\d{2})[/-](\d{2})/);
            if (!dateMatch) continue;

            const normDate = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
            const code = (v[codeIdx] || '').trim();
            const name = (v[nameIdx] || '').trim();
            const qty = parseInt(String(v[qtyIdx] || '0').replace(/,/g, ''), 10) || 0;
            const unitPrice = parseAmount(v[priceIdx]);
            let supplyAmount = parseAmount(v[supplyIdx]);
            let taxAmount = parseAmount(v[taxIdx]);
            let totalAmount = parseAmount(v[totalIdx]);
            if (!totalAmount && (supplyAmount || taxAmount)) totalAmount = supplyAmount + taxAmount;
            if (!supplyAmount && totalAmount) {
                supplyAmount = Math.round(totalAmount / 1.1);
                taxAmount = totalAmount - supplyAmount;
            }

            items.push({
                dateNo: rawDate,
                date: normDate,
                year: dateMatch[1],
                month: `${dateMatch[1]}-${dateMatch[2]}`,
                quarter: `${dateMatch[1]}-Q${Math.ceil(parseInt(dateMatch[2], 10) / 3)}`,
                buyer: (v[buyerIdx] || '').trim(),
                code,
                name,
                qty,
                unitPrice: unitPrice || (qty > 0 ? Math.round(supplyAmount / qty) : 0),
                supplyAmount,
                taxAmount,
                totalAmount
            });
        }
        return items;
    }

    // ===== TWIST 결산 - 매입 CSV 파싱 =====
    function parseTwistPurchaseCSV(text) {
        if (!text) return [];
        const lines = parseCSVTextIntoLines(text);
        let headerRowIdx = -1;
        for (let r = 0; r < Math.min(lines.length, 10); r++) {
            const cols = parseCSVLine(lines[r]);
            const joined = cols.join(',');
            if (joined.includes('일자') && (joined.includes('구매처') || joined.includes('품목코드') || joined.includes('합계'))) {
                headerRowIdx = r;
                break;
            }
        }

        let dateIdx = 0, supplierIdx = 1, clientIdx = 2, specIdx = 3, codeIdx = 4, nameIdx = 5;
        let qtyIdx = 6, priceIdx = 7, supplyIdx = -1, taxIdx = -1, totalIdx = 8;

        if (headerRowIdx !== -1) {
            const headers = parseCSVLine(lines[headerRowIdx]).map(h => h.trim().replace(/^\ufeff/, ''));
            dateIdx = -1; supplierIdx = -1; clientIdx = -1; specIdx = -1; codeIdx = -1; nameIdx = -1;
            qtyIdx = -1; priceIdx = -1; supplyIdx = -1; taxIdx = -1; totalIdx = -1;
            headers.forEach((h, idx) => {
                if (h.includes('일자')) dateIdx = idx;
                else if (h.includes('구매처') || h.includes('공급처')) supplierIdx = idx;
                else if (h.includes('납품처')) clientIdx = idx;
                else if (h === '사양' || h.includes('견적')) specIdx = idx;
                else if (h.includes('품목코드') || h.includes('코드')) codeIdx = idx;
                else if (h.includes('품목명') || h.includes('규격')) nameIdx = idx;
                else if (h.includes('수량')) qtyIdx = idx;
                else if (h.includes('단가')) priceIdx = idx;
                else if (h.includes('공급가')) supplyIdx = idx;
                else if (h.includes('부가세') || h.includes('세액')) taxIdx = idx;
                else if (h.includes('합계') || h.includes('총액')) totalIdx = idx;
            });
            if (dateIdx === -1) dateIdx = 0;
            if (supplierIdx === -1) supplierIdx = 1;
            if (clientIdx === -1) clientIdx = 2;
            if (specIdx === -1) specIdx = 3;
            if (codeIdx === -1) codeIdx = 4;
            if (nameIdx === -1) nameIdx = 5;
            if (qtyIdx === -1) qtyIdx = 6;
            if (priceIdx === -1) priceIdx = 7;
            if (totalIdx === -1) totalIdx = supplyIdx !== -1 ? supplyIdx + 2 : 8;
        }

        const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 1;
        const items = [];
        for (let i = startRow; i < lines.length; i++) {
            const v = parseCSVLine(lines[i]);
            if (!v || v.length < 6) continue;
            const rawDate = (v[dateIdx] || '').trim().replace(/^\ufeff/, '');
            if (!rawDate || rawDate.startsWith('합계') || rawDate.startsWith('총계') || rawDate.startsWith('총합계') || rawDate.startsWith('회사명')) continue;
            const dateMatch = rawDate.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
            if (!dateMatch) continue;

            const yyyy = dateMatch[1];
            const mm = String(parseInt(dateMatch[2], 10)).padStart(2, '0');
            const dd = String(parseInt(dateMatch[3], 10)).padStart(2, '0');
            const normDate = `${yyyy}-${mm}-${dd}`;
            const code = (v[codeIdx] || '').trim();
            const name = (v[nameIdx] || '').trim();
            const qty = parseInt(String(v[qtyIdx] || '0').replace(/,/g, ''), 10) || 0;
            const unitPrice = parseAmount(v[priceIdx]);
            let supplyAmount = supplyIdx !== -1 ? parseAmount(v[supplyIdx]) : 0;
            let taxAmount = taxIdx !== -1 ? parseAmount(v[taxIdx]) : 0;
            let totalAmount = totalIdx !== -1 ? parseAmount(v[totalIdx]) : 0;

            if (!totalAmount && (supplyAmount || taxAmount)) totalAmount = supplyAmount + taxAmount;
            if (!supplyAmount && totalAmount) {
                supplyAmount = Math.round(totalAmount / 1.1);
                taxAmount = totalAmount - supplyAmount;
            } else if (supplyAmount && !taxAmount && totalAmount) {
                taxAmount = totalAmount - supplyAmount;
            }

            items.push({
                dateNo: rawDate,
                date: normDate,
                year: yyyy,
                month: `${yyyy}-${mm}`,
                quarter: `${yyyy}-Q${Math.ceil(parseInt(mm, 10) / 3)}`,
                supplier: (v[supplierIdx] || '').trim(),
                client: (v[clientIdx] || '').trim(),
                spec: (v[specIdx] || '').trim(),
                code,
                name,
                qty,
                unitPrice: unitPrice || (qty > 0 ? Math.round(supplyAmount / qty) : 0),
                supplyAmount,
                taxAmount,
                totalAmount
            });
        }
        return items;
    }

    // ===== TWIST 결산 - 판매 CSV 파싱 =====
    function parseTwistSalesCSV(text) {
        if (!text) return [];
        const lines = parseCSVTextIntoLines(text);
        let headerRowIdx = -1;
        for (let r = 0; r < Math.min(lines.length, 10); r++) {
            const cols = parseCSVLine(lines[r]);
            const joined = cols.join(',');
            if (joined.includes('일자') && (joined.includes('거래처') || joined.includes('품목코드'))) {
                headerRowIdx = r;
                break;
            }
        }

        let dateIdx = 0, buyerIdx = 1, codeIdx = 2, nameIdx = 3, specIdx = 4;
        let qtyIdx = 5, priceIdx = 6, supplyIdx = 7, taxIdx = 8, totalIdx = 9;

        if (headerRowIdx !== -1) {
            const headers = parseCSVLine(lines[headerRowIdx]).map(h => h.trim().replace(/^\ufeff/, ''));
            dateIdx = -1; buyerIdx = -1; codeIdx = -1; nameIdx = -1; specIdx = -1;
            qtyIdx = -1; priceIdx = -1; supplyIdx = -1; taxIdx = -1; totalIdx = -1;
            headers.forEach((h, idx) => {
                if (h.includes('일자')) dateIdx = idx;
                else if (h.includes('거래처')) buyerIdx = idx;
                else if (h.includes('품목코드') || h.includes('코드')) codeIdx = idx;
                else if (h.includes('품목명') || h.includes('규격')) nameIdx = idx;
                else if (h === '사양' || h.includes('견적')) specIdx = idx;
                else if (h.includes('수량')) qtyIdx = idx;
                else if (h.includes('단가')) priceIdx = idx;
                else if (h.includes('공급가')) supplyIdx = idx;
                else if (h.includes('부가세') || h.includes('세액')) taxIdx = idx;
                else if (h.includes('합계') || h.includes('총액')) totalIdx = idx;
            });
            if (dateIdx === -1) dateIdx = 0;
            if (buyerIdx === -1) buyerIdx = 1;
            if (codeIdx === -1) codeIdx = 2;
            if (nameIdx === -1) nameIdx = 3;
            if (qtyIdx === -1) qtyIdx = 5;
            if (priceIdx === -1) priceIdx = 6;
            if (supplyIdx === -1) supplyIdx = 7;
            if (taxIdx === -1) taxIdx = 8;
            if (totalIdx === -1) totalIdx = 9;
        }

        const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 1;
        const items = [];
        for (let i = startRow; i < lines.length; i++) {
            const v = parseCSVLine(lines[i]);
            if (!v || v.length < 6) continue;
            const rawDate = (v[dateIdx] || '').trim().replace(/^\ufeff/, '');
            if (!rawDate || rawDate.startsWith('합계') || rawDate.startsWith('총계') || rawDate.startsWith('총합계') || rawDate.startsWith('회사명')) continue;
            const dateMatch = rawDate.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
            if (!dateMatch) continue;

            const yyyy = dateMatch[1];
            const mm = String(parseInt(dateMatch[2], 10)).padStart(2, '0');
            const dd = String(parseInt(dateMatch[3], 10)).padStart(2, '0');
            const normDate = `${yyyy}-${mm}-${dd}`;
            const code = (v[codeIdx] || '').trim();
            const name = (v[nameIdx] || '').trim();
            const spec = specIdx !== -1 ? (v[specIdx] || '').trim() : '';
            const qty = parseInt(String(v[qtyIdx] || '0').replace(/,/g, ''), 10) || 0;
            const unitPrice = parseAmount(v[priceIdx]);
            let supplyAmount = parseAmount(v[supplyIdx]);
            let taxAmount = parseAmount(v[taxIdx]);
            let totalAmount = parseAmount(v[totalIdx]);
            if (!totalAmount && (supplyAmount || taxAmount)) totalAmount = supplyAmount + taxAmount;
            if (!supplyAmount && totalAmount) {
                supplyAmount = Math.round(totalAmount / 1.1);
                taxAmount = totalAmount - supplyAmount;
            }

            items.push({
                dateNo: rawDate,
                date: normDate,
                year: yyyy,
                month: `${yyyy}-${mm}`,
                quarter: `${yyyy}-Q${Math.ceil(parseInt(mm, 10) / 3)}`,
                buyer: (v[buyerIdx] || '').trim(),
                code,
                name,
                spec,
                qty,
                unitPrice: unitPrice || (qty > 0 ? Math.round(supplyAmount / qty) : 0),
                supplyAmount,
                taxAmount,
                totalAmount
            });
        }
        return items;
    }

    // ===== 엑셀 워크시트 -> CSV 변환 (필터로 숨긴 행 자동 제외) =====
    function sheetToVisibleCsv(worksheet) {
        if (!worksheet || !worksheet['!ref'] || typeof XLSX === 'undefined') return '';
        const range = XLSX.utils.decode_range(worksheet['!ref']);
        const rowsMeta = worksheet['!rows'] || [];
        const lines = [];

        for (let r = range.s.r; r <= range.e.r; r++) {
            if (rowsMeta[r] && rowsMeta[r].hidden) continue;
            const cols = [];
            for (let c = range.s.c; c <= range.e.c; c++) {
                const addr = XLSX.utils.encode_cell({ r, c });
                const cell = worksheet[addr];
                let val = '';
                if (cell) {
                    if (cell.t === 'd' && cell.v instanceof Date) {
                        const y = cell.v.getFullYear();
                        const m = String(cell.v.getMonth() + 1).padStart(2, '0');
                        const d = String(cell.v.getDate()).padStart(2, '0');
                        val = `${y}-${m}-${d}`;
                    } else if (cell.w !== undefined && cell.w !== null) {
                        val = String(cell.w);
                    } else if (cell.v !== undefined && cell.v !== null) {
                        val = String(cell.v);
                    }
                }
                if (/[",\r\n]/.test(val)) {
                    val = '"' + val.replace(/"/g, '""') + '"';
                }
                cols.push(val);
            }
            lines.push(cols.join(','));
        }
        return lines.join('\n');
    }

    async function fetchCsvOrExcel(candidateFiles) {
        for (const f of candidateFiles) {
            try {
                const r = await fetch(encodeURI(f));
                if (!r.ok) continue;
                const cleanPath = f.split('?')[0].toLowerCase();
                if ((cleanPath.endsWith('.xlsx') || cleanPath.endsWith('.xls')) && typeof XLSX !== 'undefined') {
                    const buf = await r.arrayBuffer();
                    if (!buf || buf.byteLength === 0) continue;
                    const wb = XLSX.read(new Uint8Array(buf), { type: 'array', cellDates: true, cellStyles: true });
                    const ws = wb.Sheets[wb.SheetNames[0]];
                    const csv = sheetToVisibleCsv(ws);
                    if (csv && csv.trim().length > 0) return csv;
                } else {
                    const txt = await r.text();
                    if (txt && txt.trim().length > 0) return txt;
                }
            } catch (e) {}
        }
        return null;
    }

    // ===== 데이터 로드 =====
    async function loadData() {
        try {
            const t = Date.now();
            const savedSales = localStorage.getItem('custom_sales_data');
            const savedCard = localStorage.getItem('custom_card_sales_data');
            const savedPurchase = localStorage.getItem('custom_purchase_data');
            const savedExtPurchase = localStorage.getItem('custom_ext_purchase_data');
            const savedExtSales = localStorage.getItem('custom_ext_sales_data');
            const savedNujenPurchase = localStorage.getItem('custom_nujen_purchase_data');
            const savedNujenSales = localStorage.getItem('custom_nujen_sales_data');
            // EXT 판매현황 서버 CSV 교체(판매단가 기준 전환) 시 1회성 캐시 초기화용 버전 키
            const EXT_INV_SALES_DATA_VERSION = '20261222_saleprice_v2';
            if (localStorage.getItem('ext_inv_sales_data_version') !== EXT_INV_SALES_DATA_VERSION) {
                localStorage.removeItem('custom_ext_inv_sales_data');
                localStorage.setItem('ext_inv_sales_data_version', EXT_INV_SALES_DATA_VERSION);
            }
            const savedExtInvSales = localStorage.getItem('custom_ext_inv_sales_data');
            // EXT 매입현황(나노엔텍 선매입) 교체 시 1회성 캐시 초기화용 버전 키
            const EXT_INV_ADD_PURCHASE_VERSION = '20261222_nanoentek_v1';
            if (localStorage.getItem('ext_inv_add_purchase_version') !== EXT_INV_ADD_PURCHASE_VERSION) {
                localStorage.removeItem('custom_ext_inv_add_purchase_data');
                localStorage.setItem('ext_inv_add_purchase_version', EXT_INV_ADD_PURCHASE_VERSION);
            }
            const savedExtInvAddPurchase = localStorage.getItem('custom_ext_inv_add_purchase_data');

            // NGS 재고관리 서버 CSV/엑셀 교체 시 기존 브라우저 캐시(localStorage) 자동 초기화
            const NGS_INV_DATA_VERSION = '20261218_rev2';
            if (localStorage.getItem('ngs_inv_data_version') !== NGS_INV_DATA_VERSION) {
                localStorage.removeItem('custom_ngs_inv_purchase_data');
                localStorage.removeItem('custom_ngs_inv_sales_data');
                localStorage.setItem('ngs_inv_data_version', NGS_INV_DATA_VERSION);
            }
            const savedNgsInvPurchase = localStorage.getItem('custom_ngs_inv_purchase_data');
            const savedNgsInvSales = localStorage.getItem('custom_ngs_inv_sales_data');

            // TWIST 결산 서버 CSV 교체 시 1회성 브라우저 캐시 초기화용 버전 키
            const TWIST_DATA_VERSION = '20261223_rev4';
            if (localStorage.getItem('twist_data_version') !== TWIST_DATA_VERSION) {
                localStorage.removeItem('custom_twist_purchase_data');
                localStorage.removeItem('custom_twist_sales_data');
                localStorage.setItem('twist_data_version', TWIST_DATA_VERSION);
            }
            const savedTwistPurchase = localStorage.getItem('custom_twist_purchase_data');
            const savedTwistSales = localStorage.getItem('custom_twist_sales_data');

            const fetches = [
                !savedSales ? fetch(`매출.csv?v=${t}`).then(r => r.text()) : Promise.resolve(null),
                fetch(`카드매출전표.csv?v=${t}`).then(r => r.ok ? r.text() : null).catch(() => null),
                !savedPurchase ? fetch(`매입.csv?v=${t}`).then(r => r.text()) : Promise.resolve(null),
                Promise.resolve(null),
                Promise.resolve(null),
                Promise.resolve(null),
                Promise.resolve(null),
                fetch(encodeURI(`EXT재고관리/EXT 기초매입 신규.csv?v=${t}`)).then(r => r.ok ? r.text() : null).catch(() => null),
                (async () => {
                    const candidateFiles = [
                        `EXT재고관리/EXT_판매현황_판매단가.csv?v=${t}`,
                        `EXT재고관리/판매현황 및 구매단가.csv?v=${t}`,
                        `EXT재고관리/판매현황_수정.csv?v=${t}`,
                        `EXT재고관리/판매현황.csv?v=${t}`
                    ];
                    for (const f of candidateFiles) {
                        try {
                            const r = await fetch(encodeURI(f));
                            if (r.ok) {
                                const txt = await r.text();
                                if (txt && txt.trim().length > 0) return txt;
                            }
                        } catch(e) {}
                    }
                    return null;
                })(),
                (async () => {
                    const candidateFiles = [
                        `EXT재고관리/나노엔텍 선매입.csv?v=${t}`
                    ];
                    for (const f of candidateFiles) {
                        try {
                            const r = await fetch(encodeURI(f));
                            if (r.ok) {
                                const txt = await r.text();
                                if (txt && txt.trim().length > 0) {
                                    return parseExtInvAddPurchaseCSV(txt);
                                }
                            }
                        } catch(e) {}
                    }
                    return [];
                })(),
                fetchCsvOrExcel([
                    `뉴진스 재고관리/매입수정1.xlsx?v=${t}`,
                    `뉴진스 재고관리/매입수정1.csv?v=${t}`,
                    `뉴진스 재고관리/매입수정.xlsx?v=${t}`,
                    `뉴진스 재고관리/매입수정.csv?v=${t}`,
                    `뉴진스 재고관리/매입.xlsx?v=${t}`,
                    `뉴진스 재고관리/매입.csv?v=${t}`
                ]),
                fetchCsvOrExcel([
                    `뉴진스 재고관리/판매_12.18_수정.xlsx?v=${t}`,
                    `뉴진스 재고관리/판매_12.18_수정.csv?v=${t}`,
                    `뉴진스 재고관리/판매_12.17.xlsx?v=${t}`,
                    `뉴진스 재고관리/판매_12.17.csv?v=${t}`,
                    `뉴진스 재고관리/판매.xlsx?v=${t}`,
                    `뉴진스 재고관리/판매.csv?v=${t}`
                ]),
                fetchCsvOrExcel([
                    `TWIST결산/TWIST_매입.csv?v=${t}`
                ]),
                fetchCsvOrExcel([
                    `TWIST결산/판매현황내역.xlsx?v=${t}`,
                    `TWIST결산/판매현황내역.csv?v=${t}`,
                    `TWIST결산/TWIST_판매.xlsx?v=${t}`,
                    `TWIST결산/TWIST_판매.csv?v=${t}`
                ])
            ];

            const [salesText, cardText, purchaseText, extPurchaseText, extSalesText, nujenPurchaseText, nujenSalesText, extInvPurchaseText, extInvSalesText, extInvAddPurchaseItems, ngsInvPurchaseText, ngsInvSalesText, twistPurchaseText, twistSalesText] = await Promise.all(fetches);

            const cutoffDate = `${Math.max(2026, new Date().getFullYear())}/12/31`;
            function filterCutoff(d, dateField) {
                if (!d[dateField]) return true;
                const clean = d[dateField].split(' ')[0].replace(/-/g, '/');
                return clean <= cutoffDate;
            }

            // 1. 매출
            if (savedSales) {
                state.salesData = JSON.parse(savedSales);
            } else if (salesText) {
                const salesLines = parseCSVTextIntoLines(salesText);
                state.salesData = [];
                for (let i = 2; i < salesLines.length; i++) {
                    const v = parseCSVLine(salesLines[i]);
                    if (v.length < 15 || !v[0]) continue;
                    const cleanDate = v[0].trim().replace(/^\ufeff/, '');
                    if (!/^\d{4}[-/]\d{2}[-/]\d{2}/.test(cleanDate)) continue;
                    state.salesData.push({
                        date: v[0],
                        approvalNo: v[1],
                        issueDate: v[2],
                        sendDate: v[3],
                        supplierBizNo: v[4],
                        supplierName: v[6],
                        supplierCeo: v[7],
                        buyerBizNo: v[9],
                        buyerName: v[11],
                        buyerCeo: v[12],
                        buyerAddr: v[13],
                        totalAmount: parseAmount(v[14]),
                        supplyAmount: parseAmount(v[15]),
                        taxAmount: parseAmount(v[16]),
                        classification: v[17],
                        type: v[18],
                        issueType: v[19],
                        note: v[20],
                        receiptType: v[21],
                        itemDate: v[25],
                        itemName: v[26],
                        itemSpec: v[27],
                        itemQty: v[28],
                        itemUnitPrice: v[29],
                        itemSupply: v[30],
                        itemTax: v[31]
                    });
                }
                state.salesData = state.salesData.filter(d => filterCutoff(d, 'date'));
            }

            // 2. 카드매출
            let validCardData = [];
            if (savedCard) {
                try {
                    const parsed = JSON.parse(savedCard);
                    validCardData = (Array.isArray(parsed) ? parsed : []).filter(item => {
                        if (!item || !item.date) return false;
                        const d = String(item.date).trim().replace(/^\ufeff/, '');
                        if (['카드사', '조회일', '거래일자', '총계', '소계', '합계', '일별 승인내역', '일별승인내역', '회원ID', '가맹점'].some(kw => d.includes(kw))) return false;
                        return /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(d) || /^\d{8}$/.test(d);
                    });
                } catch (e) {
                    validCardData = [];
                }
            }

            if (validCardData.length > 0) {
                state.cardSalesData = validCardData;
                localStorage.setItem('custom_card_sales_data', JSON.stringify(validCardData));
            } else {
                if (savedCard) {
                    localStorage.removeItem('custom_card_sales_data');
                }
                if (cardText) {
                    const cardLines = parseCSVTextIntoLines(cardText);
                    state.cardSalesData = [];
                    for (let i = 0; i < cardLines.length; i++) {
                        const v = parseCSVLine(cardLines[i]);
                        if (!v || !v[0]) continue;
                        const cleanDate = String(v[0]).trim().replace(/^\ufeff/, '');
                        if (['카드사', '조회일', '거래일자', '총계', '소계', '합계', '일별 승인내역', '일별승인내역', '회원ID', '가맹점'].some(kw => cleanDate.includes(kw))) continue;
                        if (!/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(cleanDate) && !/^\d{8}$/.test(cleanDate)) continue;
                        state.cardSalesData.push({
                            date: cleanDate,
                            totalAmount: parseAmount(v[1]),
                            totalCount: parseInt(v[2]) || 0,
                            approvedAmount: parseAmount(v[3]),
                            approvedCount: parseInt(v[4]) || 0,
                            cancelledAmount: parseAmount(v[5]),
                            cancelledCount: parseInt(v[6]) || 0
                        });
                    }
                    state.cardSalesData = state.cardSalesData.filter(d => filterCutoff(d, 'date'));
                }
            }

            // 3. 매입
            if (savedPurchase) {
                state.purchaseData = JSON.parse(savedPurchase);
            } else if (purchaseText) {
                const purchaseLines = parseCSVTextIntoLines(purchaseText);
                state.purchaseData = [];
                for (let i = 2; i < purchaseLines.length; i++) {
                    const v = parseCSVLine(purchaseLines[i]);
                    if (v.length < 15 || !v[0]) continue;
                    const cleanDate = v[0].trim().replace(/^\ufeff/, '');
                    if (!/^\d{4}[-/]\d{2}[-/]\d{2}/.test(cleanDate)) continue;
                    state.purchaseData.push({
                        date: v[0],
                        approvalNo: v[1],
                        issueDate: v[2],
                        sendDate: v[3],
                        supplierBizNo: v[4],
                        supplierName: v[6],
                        supplierCeo: v[7],
                        supplierAddr: v[8],
                        buyerBizNo: v[9],
                        buyerName: v[11],
                        buyerCeo: v[12],
                        totalAmount: parseAmount(v[14]),
                        supplyAmount: parseAmount(v[15]),
                        taxAmount: parseAmount(v[16]),
                        classification: v[17],
                        type: v[18],
                        issueType: v[19],
                        note: v[20],
                        receiptType: v[21],
                        itemDate: v[25],
                        itemName: v[26],
                        itemSpec: v[27],
                        itemQty: v[28],
                        itemUnitPrice: v[29],
                        itemSupply: v[30],
                        itemTax: v[31]
                    });
                }
                state.purchaseData = state.purchaseData.filter(d => filterCutoff(d, 'date'));
            }

            // 4. ExT 구매현황
            if (savedExtPurchase) {
                state.extPurchaseData = JSON.parse(savedExtPurchase);
            } else if (extPurchaseText) {
                const extPurchaseLines = parseCSVTextIntoLines(extPurchaseText);
                state.extPurchaseData = [];
                for (let i = 1; i < extPurchaseLines.length; i++) {
                    const v = parseCSVLine(extPurchaseLines[i]);
                    if (!v[0] || v[0].startsWith('총합계')) continue;
                    state.extPurchaseData.push({
                        dateNo: v[0],
                        supplier: v[1],
                        code: normalizeExtCode(v[2]),
                        name: v[3],
                        qty: parseInt(v[4]) || 0,
                        unitPrice: parseAmount(v[5]),
                        supplyAmount: parseAmount(v[6]),
                        taxAmount: parseAmount(v[7]),
                        totalAmount: parseAmount(v[6]) + parseAmount(v[7])
                    });
                }
                state.extPurchaseData = state.extPurchaseData.filter(d => filterCutoff(d, 'dateNo'));
            }

            // 5. ExT 판매현황
            if (savedExtSales) {
                state.extSalesData = JSON.parse(savedExtSales);
            } else if (extSalesText) {
                const extSalesLines = parseCSVTextIntoLines(extSalesText);
                state.extSalesData = [];
                let extSalesDateIdx = 0;
                let extSalesBuyerIdx = 1;
                let extSalesQtyIdx = 2;
                let extSalesPriceIdx = 3;
                let extSalesSupplyIdx = 4;
                let extSalesTaxIdx = 5;
                let extSalesTotalIdx = 6;
                let extSalesCodeIdx = 7;
                let extSalesNameIdx = 8;
                let extSalesCollectionIdx = -1;
                if (extSalesLines.length > 1) {
                    const headers = parseCSVLine(extSalesLines[1]);
                    extSalesDateIdx = headers.indexOf('일자-No.');
                    extSalesBuyerIdx = headers.indexOf('거래처명');
                    extSalesCollectionIdx = headers.indexOf('수금일');
                    extSalesQtyIdx = headers.indexOf('수량');
                    extSalesPriceIdx = headers.indexOf('단가');
                    extSalesSupplyIdx = headers.indexOf('공급가액');
                    extSalesTaxIdx = headers.indexOf('부가세');
                    extSalesTotalIdx = headers.indexOf('합계');
                    extSalesCodeIdx = headers.indexOf('품목코드');
                    extSalesNameIdx = headers.indexOf('품목명(규격)');
                    if (extSalesDateIdx === -1) extSalesDateIdx = 0;
                    if (extSalesBuyerIdx === -1) extSalesBuyerIdx = 1;
                    if (extSalesQtyIdx === -1) extSalesQtyIdx = extSalesCollectionIdx !== -1 ? 3 : 2;
                    if (extSalesPriceIdx === -1) extSalesPriceIdx = extSalesCollectionIdx !== -1 ? 4 : 3;
                    if (extSalesSupplyIdx === -1) extSalesSupplyIdx = extSalesCollectionIdx !== -1 ? 5 : 4;
                    if (extSalesTaxIdx === -1) extSalesTaxIdx = extSalesCollectionIdx !== -1 ? 6 : 5;
                    if (extSalesTotalIdx === -1) extSalesTotalIdx = extSalesCollectionIdx !== -1 ? 7 : 6;
                    if (extSalesCodeIdx === -1) extSalesCodeIdx = extSalesCollectionIdx !== -1 ? 8 : 7;
                    if (extSalesNameIdx === -1) extSalesNameIdx = extSalesCollectionIdx !== -1 ? 9 : 8;
                }
                for (let i = 2; i < extSalesLines.length; i++) {
                    const v = parseCSVLine(extSalesLines[i]);
                    if (!v[0] || v[0].startsWith('총합계')) continue;
                    state.extSalesData.push({
                        dateNo: v[extSalesDateIdx] || '',
                        buyer: v[extSalesBuyerIdx] || '',
                        collectionDate: extSalesCollectionIdx !== -1 ? (v[extSalesCollectionIdx] || '') : '',
                        qty: parseInt(v[extSalesQtyIdx]) || 0,
                        unitPrice: parseAmount(v[extSalesPriceIdx]),
                        supplyAmount: parseAmount(v[extSalesSupplyIdx]),
                        taxAmount: parseAmount(v[extSalesTaxIdx]),
                        totalAmount: parseAmount(v[extSalesTotalIdx]),
                        code: normalizeExtCode(v[extSalesCodeIdx]),
                        name: v[extSalesNameIdx] || ''
                    });
                }
                state.extSalesData = state.extSalesData.filter(d => filterCutoff(d, 'dateNo'));
            }

            // 6. 뉴진스 제품 구매현황
            if (savedNujenPurchase) {
                state.nujenPurchaseData = JSON.parse(savedNujenPurchase);
            } else if (nujenPurchaseText) {
                const nujenPurchaseLines = parseCSVTextIntoLines(nujenPurchaseText);
                state.nujenPurchaseData = [];
                for (let i = 2; i < nujenPurchaseLines.length; i++) {
                    const v = parseCSVLine(nujenPurchaseLines[i]);
                    if (!v[0] || v[0].startsWith('총합계') || v[0].startsWith('총계') || v[0].includes('오후')) continue;
                    state.nujenPurchaseData.push({
                        dateNo: v[0],
                        supplier: v[1],
                        code: v[3],
                        name: v[4],
                        qty: parseInt(v[5]) || 0,
                        unitPrice: parseAmount(v[6]),
                        supplyAmount: parseAmount(v[7]),
                        taxAmount: parseAmount(v[8]),
                        totalAmount: parseAmount(v[9])
                    });
                }
                state.nujenPurchaseData = state.nujenPurchaseData.filter(d => filterCutoff(d, 'dateNo'));
            }

            // 7. 뉴진스 제품 판매현황
            if (savedNujenSales) {
                state.nujenSalesData = JSON.parse(savedNujenSales);
            } else if (nujenSalesText) {
                const nujenSalesLines = parseCSVTextIntoLines(nujenSalesText);
                state.nujenSalesData = [];
                for (let i = 1; i < nujenSalesLines.length; i++) {
                    const v = parseCSVLine(nujenSalesLines[i]);
                    if (!v[0] || v[0].startsWith('총합계') || v[0].startsWith('총계') || v[0].includes('오후')) continue;
                    state.nujenSalesData.push({
                        dateNo: v[0],
                        buyer: v[1],
                        qty: parseInt(v[2]) || 0,
                        unitPrice: parseAmount(v[3]),
                        supplyAmount: parseAmount(v[4]),
                        taxAmount: parseAmount(v[5]),
                        totalAmount: parseAmount(v[6]),
                        code: v[7],
                        name: v[8]
                    });
                }
                state.nujenSalesData = state.nujenSalesData.filter(d => filterCutoff(d, 'dateNo'));
            }

            // 8. EXT 재고관리 - 기초매입(목표) 데이터 로드
            if (extInvPurchaseText) {
                const extInvPLines = parseCSVTextIntoLines(extInvPurchaseText);
                state.extInvPurchaseData = [];
                for (let i = 1; i < extInvPLines.length; i++) {
                    const v = parseCSVLine(extInvPLines[i]);
                    if (!v[0] || v[0].startsWith('총합계') || v[0].startsWith('총계')) continue;
                    state.extInvPurchaseData.push({
                        dateNo: v[0],
                        code: normalizeExtCode(v[1]),
                        name: v[2],
                        qty: parseInt(v[3]) || 0,
                        unitPrice: parseAmount(v[4]),
                        supplyAmount: parseAmount(v[5]),
                        taxAmount: parseAmount(v[6]),
                        totalAmount: parseAmount(v[5]) + parseAmount(v[6])
                    });
                }
            }

            // 9. EXT 재고관리 - 판매현황(실적) 데이터 로드
            let serverSalesItems = [];
            if (extInvSalesText) {
                serverSalesItems = parseExtInvSalesCSV(extInvSalesText);
            }

            if (savedExtInvSales) {
                try {
                    const parsedSaved = JSON.parse(savedExtInvSales);
                    state.extInvSalesData = Array.isArray(parsedSaved) ? parsedSaved : serverSalesItems;
                } catch(e) {
                    state.extInvSalesData = serverSalesItems;
                }
            } else {
                state.extInvSalesData = serverSalesItems;
            }
            state.extInvSalesData.sort((a, b) => (b.dateNo || '').localeCompare(a.dateNo || ''));

            // 10. EXT 재고관리 - 매입현황 (나노엔텍 선매입) 데이터 로드
            let localAddPurchase = [];
            if (savedExtInvAddPurchase) {
                try {
                    const parsedLoc = JSON.parse(savedExtInvAddPurchase);
                    localAddPurchase = Array.isArray(parsedLoc) ? parsedLoc : [];
                } catch(e) {
                    localAddPurchase = [];
                }
            }

            if (localAddPurchase.length > 0) {
                state.extInvAddPurchaseData = localAddPurchase;
            } else if (extInvAddPurchaseItems && Array.isArray(extInvAddPurchaseItems) && extInvAddPurchaseItems.length > 0) {
                state.extInvAddPurchaseData = [...extInvAddPurchaseItems];
            } else {
                state.extInvAddPurchaseData = [];
            }
            state.extInvAddPurchaseData.sort(compareNgsDateDesc);

            // 11. NGS 재고관리 - 매입/판매 데이터 로드
            if (savedNgsInvPurchase) {
                try {
                    state.ngsInvPurchaseData = JSON.parse(savedNgsInvPurchase);
                } catch(e) {
                    state.ngsInvPurchaseData = ngsInvPurchaseText ? parseNgsInvPurchaseCSV(ngsInvPurchaseText) : [];
                }
            } else {
                state.ngsInvPurchaseData = ngsInvPurchaseText ? parseNgsInvPurchaseCSV(ngsInvPurchaseText) : [];
            }
            state.ngsInvPurchaseData.sort(compareNgsDateDesc);

            if (savedNgsInvSales) {
                try {
                    state.ngsInvSalesData = JSON.parse(savedNgsInvSales);
                } catch(e) {
                    state.ngsInvSalesData = ngsInvSalesText ? parseNgsInvSalesCSV(ngsInvSalesText) : [];
                }
            } else {
                state.ngsInvSalesData = ngsInvSalesText ? parseNgsInvSalesCSV(ngsInvSalesText) : [];
            }
            state.ngsInvSalesData.sort(compareNgsDateDesc);

            // 12. TWIST 결산 - 매입/판매 데이터 로드
            if (savedTwistPurchase) {
                try {
                    state.twistPurchaseData = JSON.parse(savedTwistPurchase);
                } catch(e) {
                    state.twistPurchaseData = twistPurchaseText ? parseTwistPurchaseCSV(twistPurchaseText) : [];
                }
            } else {
                state.twistPurchaseData = twistPurchaseText ? parseTwistPurchaseCSV(twistPurchaseText) : [];
            }
            state.twistPurchaseData.sort(compareNgsDateDesc);

            if (savedTwistSales) {
                try {
                    state.twistSalesData = JSON.parse(savedTwistSales);
                } catch(e) {
                    state.twistSalesData = twistSalesText ? parseTwistSalesCSV(twistSalesText) : [];
                }
            } else {
                state.twistSalesData = twistSalesText ? parseTwistSalesCSV(twistSalesText) : [];
            }
            state.twistSalesData.sort(compareNgsDateDesc);

            // 부가세 카드 데이터 로드
            const savedVatData = localStorage.getItem('vat_card_data');
            if (savedVatData) {
                try {
                    state.vatCardData = JSON.parse(savedVatData);
                } catch(e) {
                    state.vatCardData = JSON.parse(JSON.stringify(DEFAULT_VAT_CARD_DATA));
                }
            } else {
                state.vatCardData = JSON.parse(JSON.stringify(DEFAULT_VAT_CARD_DATA));
            }
            // DEFAULT_VAT_CARD_DATA에 있는 월이 없으면 보충
            DEFAULT_VAT_CARD_DATA.forEach(defRow => {
                if (!state.vatCardData.some(r => r.month === defRow.month)) {
                    state.vatCardData.push(JSON.parse(JSON.stringify(defRow)));
                }
            });
            state.vatCardData.sort((a, b) => a.month.localeCompare(b.month));

            // 고정지출 데이터 로드 (인건비)
            const savedLaborData = localStorage.getItem('fixed_labor_data');
            if (savedLaborData) {
                try { state.fixedLaborData = JSON.parse(savedLaborData); }
                catch(e) { state.fixedLaborData = JSON.parse(JSON.stringify(DEFAULT_FIXED_LABOR_DATA)); }
            } else {
                state.fixedLaborData = JSON.parse(JSON.stringify(DEFAULT_FIXED_LABOR_DATA));
            }

            // 기저장된 데이터 직급 업데이트 마이그레이션
            state.fixedLaborData.forEach(d => {
                if (d.items) {
                    d.items.forEach(item => {
                        if (item.name === '나혜원') item.role = '부장';
                        if (item.name === '양유지') item.role = '매니저';
                    });
                }
            });

            // 고정지출 데이터 로드 (사무실비용)
            const savedOfficeData = localStorage.getItem('fixed_office_data');
            if (savedOfficeData) {
                try { state.fixedOfficeData = JSON.parse(savedOfficeData); }
                catch(e) { state.fixedOfficeData = JSON.parse(JSON.stringify(DEFAULT_FIXED_OFFICE_DATA)); }
            } else {
                state.fixedOfficeData = JSON.parse(JSON.stringify(DEFAULT_FIXED_OFFICE_DATA));
            }

            // 고정지출 데이터 로드 (거래처 지출)
            const savedVendorData = localStorage.getItem('fixed_vendor_data');
            if (savedVendorData) {
                try { state.fixedVendorData = JSON.parse(savedVendorData); }
                catch(e) { state.fixedVendorData = JSON.parse(JSON.stringify(DEFAULT_FIXED_VENDOR_DATA)); }
            } else {
                state.fixedVendorData = JSON.parse(JSON.stringify(DEFAULT_FIXED_VENDOR_DATA));
            }

            // 고정지출 항목/직원 구조 로드
            const savedLaborPeople = localStorage.getItem('fixed_labor_people');
            if (savedLaborPeople) {
                try { state.fixedLaborPeople = JSON.parse(savedLaborPeople); }
                catch(e) { state.fixedLaborPeople = JSON.parse(JSON.stringify(DEFAULT_FIXED_LABOR_PEOPLE)); }
            } else {
                state.fixedLaborPeople = JSON.parse(JSON.stringify(DEFAULT_FIXED_LABOR_PEOPLE));
            }

            const savedOfficeColumns = localStorage.getItem('fixed_office_columns');
            if (savedOfficeColumns) {
                try { state.fixedOfficeColumns = JSON.parse(savedOfficeColumns); }
                catch(e) { state.fixedOfficeColumns = JSON.parse(JSON.stringify(DEFAULT_FIXED_OFFICE_COLUMNS)); }
            } else {
                state.fixedOfficeColumns = JSON.parse(JSON.stringify(DEFAULT_FIXED_OFFICE_COLUMNS));
            }

            const savedVendorColumns = localStorage.getItem('fixed_vendor_columns');
            if (savedVendorColumns) {
                try { state.fixedVendorColumns = JSON.parse(savedVendorColumns); }
                catch(e) { state.fixedVendorColumns = JSON.parse(JSON.stringify(DEFAULT_FIXED_VENDOR_COLUMNS)); }
            } else {
                state.fixedVendorColumns = JSON.parse(JSON.stringify(DEFAULT_FIXED_VENDOR_COLUMNS));
            }

            // 배지 업데이트
            document.getElementById('badge-sales').textContent = state.salesData.length;
            document.getElementById('badge-card-sales').textContent = state.cardSalesData.length;
            document.getElementById('badge-purchases').textContent = state.purchaseData.length;
            document.getElementById('badge-vat').textContent = state.vatCardData.length;

            // 기간 정보
            const allDates = [
                ...state.salesData.map(d => d.date),
                ...state.cardSalesData.map(d => d.date),
                ...state.purchaseData.map(d => d.date)
            ].filter(d => d).sort();
            if (allDates.length) {
                document.getElementById('data-period').textContent =
                    `${allDates[0]} ~ ${allDates[allDates.length - 1]}`;
            }

        } catch (error) {
            console.error('데이터 로드 실패:', error);
        }
    }

    // ===== ExT 제품 필터 =====
    function isExtProduct(row) {
        const name = (row.itemName || '').toLowerCase();
        return name.includes('extransfection') || name.includes('ext-') || name.includes('exttransfection') || name.includes('starter pack');
    }

    // ===== 뉴진스 제품 분류 =====
    function classifyNujenProduct(code, name) {
        const c = (code || '').toUpperCase().trim();
        const n = (name || '').toLowerCase();

        // 1대1 코드 매치
        if (c === 'NGS-SEP-10' || c === 'NG-SEP-10') return 'ngs_sep_10';
        if (c === 'NGS-SEP-100' || c === 'NG-SEP-100') return 'ngs_sep_100';
        if (c === 'NGS-SEP-50' || c === 'NG-SEP-50') return 'ngs_sep_50';
        if (c === 'NGS-SEP-25' || c === 'NG-SEP-25') return 'ngs_sep_25';
        if (c === 'NGS-SEP-5' || c === 'NG-SEP-5') return 'ngs_sep_5';

        if (c === 'NG-STAG-1250-RTS-ER' || c === 'NGS-STAG-1250-RTS-ER') return 'ng_stag_1250_rts_er';
        if (c === 'NG-STAG-200-TRS-ER' || c === 'NG-STAG-200-TRS' || c.includes('200-TRS-ER')) return 'ng_stag_200_trs_er';
        if (c === 'NG-STAG-10-RTS-ER' || c.includes('10-RTS-ER')) return 'ng_stag_10_rts_er';

        // 팁 1250ul Racked
        if (c === 'NG-STAG-1250-RS' || c === 'NGS-STAG-1250-RS' || c === 'NGS-STAG1250-RS') return 'ng_stag_1250_rs';
        // 팁 200ul Racked
        if (c === 'NG-STAG-200-RS' || c === 'NGS-STAG-200-RS') return 'ng_stag_200_rs';
        // 팁 10ul Extra Long Racked
        if (c === 'NG-STAG-10L-RS' || c === 'NGS-STAG-10L-RS') return 'ng_stag_10l_rs';
        // 팁 10ul Racked
        if (c === 'NG-STAG-10-RS' || c === 'NGS-STAG-10-RS') return 'ng_stag_10_rs';

        // 팁 1250ul Refill
        if (c === 'NG-STAG-1250-RTS' || c === 'NGS-STAG-1250-RTS' || c === 'NGS-STAG1250-RS-2') return 'ng_stag_1250_rts';
        // 팁 200ul Refill
        if (c === 'NG-STAG-200-RTS' || c === 'NGS-STAG-200-RTS') return 'ng_stag_200_rts';
        // 팁 10ul Refill
        if (c === 'NG-STAG-10-RTS' || c === 'NGS-STAG-10-RTS') return 'ng_stag_10_rts';

        // Centrifuge Tubes
        if (c === 'NG-CT-3050-S' || c === 'NGS-CT-3050-S') return 'ng_ct_3050_s';
        if (c === 'NG-CT-3015-S' || c === 'NGS-CT-3015-S') return 'ng_ct_3015_s';

        // fallback keyword 매치
        if (n.includes('serological') && n.includes('100ml')) return 'ngs_sep_100';
        if (n.includes('serological') && n.includes('50ml')) return 'ngs_sep_50';
        if (n.includes('serological') && n.includes('25ml')) return 'ngs_sep_25';
        if (n.includes('serological') && n.includes('10ml')) return 'ngs_sep_10';
        if (n.includes('serological') && n.includes('5ml')) return 'ngs_sep_5';
        if (n.includes('centrifuge') && n.includes('50ml')) return 'ng_ct_3050_s';
        if (n.includes('centrifuge') && n.includes('15ml')) return 'ng_ct_3015_s';
        if (n.includes('refill') && n.includes('1250')) return 'ng_stag_1250_rts';
        if (n.includes('refill') && n.includes('200')) return 'ng_stag_200_rts';
        if (n.includes('refill') && n.includes('10')) return 'ng_stag_10_rts';
        if (n.includes('racked') && n.includes('1250')) return 'ng_stag_1250_rs';
        if (n.includes('racked') && n.includes('200')) return 'ng_stag_200_rs';
        if (n.includes('racked') && n.includes('10')) return 'ng_stag_10_rs';

        return null;
    }

    // ===== NuGen 글로벌 기간 필터 적용 =====
    function getFilteredNujenSalesData() {
        const data = state.nujenSalesData;
        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) {
            return data;
        }
        return data.filter(r => {
            if (!r.dateNo) return false;
            const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
            if (!m) return false;
            const year = m[1];
            const month = parseInt(m[2], 10);
            if (state.currentPeriod === 'yearly') {
                return year === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'monthly') {
                const targetStr = `${year}-${m[2]}`;
                return targetStr === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'quarterly') {
                const q = Math.ceil(month / 3);
                const targetStr = `${year}-Q${q}`;
                return targetStr === state.selectedSubPeriod;
            }
            return true;
        });
    }

    // ===== NuGen 누적 매출 필터 (기말 재고 계산용) =====
    function getAccumulatedNujenSalesData() {
        const data = state.nujenSalesData;
        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) {
            return data;
        }
        return data.filter(r => {
            if (!r.dateNo) return false;
            const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
            if (!m) return false;
            const year = parseInt(m[1], 10);
            const month = parseInt(m[2], 10);
            
            if (state.currentPeriod === 'yearly') {
                const targetYear = parseInt(state.selectedSubPeriod, 10);
                return year <= targetYear;
            } else if (state.currentPeriod === 'monthly') {
                const [targetYear, targetMonth] = state.selectedSubPeriod.split('-').map(Number);
                if (year < targetYear) return true;
                if (year === targetYear && month <= targetMonth) return true;
                return false;
            } else if (state.currentPeriod === 'quarterly') {
                const [targetYear, targetQStr] = state.selectedSubPeriod.split('-Q');
                const targetYearNum = parseInt(targetYear, 10);
                const targetQ = parseInt(targetQStr, 10);
                const q = Math.ceil(month / 3);
                
                if (year < targetYearNum) return true;
                if (year === targetYearNum && q <= targetQ) return true;
                return false;
            }
            return true;
        });
    }

    // ===== ExT 글로벌 기간 필터 적용 =====
    function getFilteredExtSalesData() {
        const data = state.extSalesData;
        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) {
            return data;
        }
        return data.filter(r => {
            if (!r.dateNo) return false;
            const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
            if (!m) return false;
            const year = m[1];
            const month = parseInt(m[2], 10);
            if (state.currentPeriod === 'yearly') {
                return year === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'monthly') {
                const targetStr = `${year}-${m[2]}`; // YYYY-MM
                return targetStr === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'quarterly') {
                const q = Math.ceil(month / 3);
                const targetStr = `${year}-Q${q}`; // YYYY-Q#
                return targetStr === state.selectedSubPeriod;
            }
            return true;
        });
    }

    // ===== ExT 누적 매출 필터 (기말 재고 계산용) =====
    function getAccumulatedExtSalesData() {
        const data = state.extSalesData;
        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) {
            return data;
        }
        return data.filter(r => {
            if (!r.dateNo) return false;
            const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
            if (!m) return false;
            const year = parseInt(m[1], 10);
            const month = parseInt(m[2], 10);
            
            if (state.currentPeriod === 'yearly') {
                const targetYear = parseInt(state.selectedSubPeriod, 10);
                return year <= targetYear;
            } else if (state.currentPeriod === 'monthly') {
                const [targetYear, targetMonth] = state.selectedSubPeriod.split('-').map(Number);
                if (year < targetYear) return true;
                if (year === targetYear && month <= targetMonth) return true;
                return false;
            } else if (state.currentPeriod === 'quarterly') {
                const [targetYear, targetQStr] = state.selectedSubPeriod.split('-Q');
                const targetYearNum = parseInt(targetYear, 10);
                const targetQ = parseInt(targetQStr, 10);
                const q = Math.ceil(month / 3);
                
                if (year < targetYearNum) return true;
                if (year === targetYearNum && q <= targetQ) return true;
                return false;
            }
            return true;
        });
    }

    // ===== 유틸리티 =====
    function formatCurrency(amount) {
        if (amount === 0) return '0원';
        const sign = amount < 0 ? '-' : '';
        return sign + Math.abs(amount).toLocaleString() + '원';
    }

    function formatFullCurrency(amount) {
        const sign = amount < 0 ? '-' : '';
        return sign + Math.abs(amount).toLocaleString() + '원';
    }

    function formatCommaNumber(amount) {
        const num = Number(amount);
        if (!Number.isFinite(num)) return '0';
        return Math.trunc(num).toLocaleString();
    }

    function parseCommaNumber(val) {
        const cleaned = String(val ?? '').replace(/[^0-9-]/g, '');
        if (cleaned === '' || cleaned === '-') return 0;
        return parseInt(cleaned, 10) || 0;
    }

    function formatInputWithCursor(input) {
        const raw = input.value;
        const selStart = input.selectionStart ?? raw.length;
        const isNegative = raw.trim().startsWith('-');
        const digitsOnly = raw.replace(/[^0-9]/g, '');

        if (digitsOnly === '') {
            input.value = isNegative ? '-' : '';
            return;
        }

        const num = parseInt(digitsOnly, 10) * (isNegative ? -1 : 1);
        const formatted = num.toLocaleString();

        const beforeCursor = raw.slice(0, selStart);
        let tokensBefore = beforeCursor.replace(/[^0-9]/g, '').length;
        if (isNegative && beforeCursor.includes('-')) tokensBefore += 1;

        input.value = formatted;

        let newPos = 0;
        let seen = 0;
        for (let i = 0; i < formatted.length; i++) {
            if (seen >= tokensBefore) break;
            if (/[0-9-]/.test(formatted[i])) {
                seen++;
            }
            newPos = i + 1;
        }
        try {
            input.setSelectionRange(newPos, newPos);
        } catch (err) {
            // ignore
        }
    }

    function showToast(message) {
        let toast = document.getElementById('app-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'app-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 30px;
                right: 30px;
                background: #1e293b;
                color: #ffffff;
                padding: 12px 24px;
                border-radius: var(--radius-md);
                box-shadow: var(--shadow-lg);
                z-index: 10000;
                font-weight: 600;
                font-size: 0.9rem;
                opacity: 0;
                transition: opacity 0.3s ease, transform 0.3s ease;
                transform: translateY(10px);
                pointer-events: none;
                display: flex;
                align-items: center;
                gap: 8px;
            `;
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
        
        if (toast.timeoutId) clearTimeout(toast.timeoutId);
        toast.timeoutId = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
        }, 3000);
    }

    // ===== 품목명/코드 크게 보기 팝업 띄우기 (차트 인터랙션) =====
    function showLargeLabelPopup(code, name, rate) {
        let toast = document.getElementById('chart-large-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'chart-large-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%) translateY(20px);
                background: #eff6ff; /* Soft light-blue background */
                border: 2px solid var(--accent-blue); /* Blue border */
                box-shadow: var(--shadow-lg);
                border-radius: var(--radius-lg);
                padding: 16px 24px;
                z-index: 9999;
                max-width: 90%;
                width: 480px;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                display: flex;
                flex-direction: column;
                gap: 8px;
            `;
            document.body.appendChild(toast);
        }

        toast.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-family:var(--font-mono); font-size:0.85rem; color:var(--text-tertiary); font-weight:600;">${code}</span>
                <span class="tag normal" style="background:rgba(59,130,246,0.1); color:var(--accent-blue); font-weight:700; font-size:0.85rem; padding:4px 8px; border-radius:6px; margin: 0;">판매율 ${rate.toFixed(1)}%</span>
            </div>
            <div style="font-size:1.2rem; font-weight:800; color:var(--text-primary); line-height:1.4; word-break:keep-all; margin-right: 20px;">
                ${name}
            </div>
            <button id="btn-close-toast"
                    style="position:absolute; top:8px; right:8px; background:none; border:none; color:var(--text-tertiary); cursor:pointer; padding:4px; display: flex; align-items: center; justify-content: center;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px; height:16px;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        `;

        toast.querySelector('#btn-close-toast').onclick = (e) => {
            e.stopPropagation();
            toast.style.opacity = '0';
            toast.style.visibility = 'hidden';
            toast.style.transform = 'translateX(-50%) translateY(20px)';
        };

        // Trigger show animation
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.visibility = 'visible';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        }, 50);

        // Auto hide after 8 seconds
        if (toast.timeoutId) clearTimeout(toast.timeoutId);
        toast.timeoutId = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.visibility = 'hidden';
            toast.style.transform = 'translateX(-50%) translateY(20px)';
        }, 8000);
    }

    function getYear(dateStr) {
        if (!dateStr) return null;
        const m = String(dateStr).trim().replace(/^\ufeff/, '').match(/^(\d{4})/);
        return m ? m[1] : null;
    }

    function getMonth(dateStr) {
        if (!dateStr) return null;
        return dateStr.substring(0, 7); // YYYY-MM
    }

    function getQuarter(dateStr) {
        if (!dateStr) return null;
        const month = parseInt(dateStr.substring(5, 7));
        const q = Math.ceil(month / 3);
        return `${dateStr.substring(0, 4)}-Q${q}`;
    }

    function getYearLabel(y) {
        return `${y}년`;
    }

    function getQuarterLabel(q) {
        const parts = q.split('-Q');
        return `${parts[0]}년 ${parts[1]}분기`;
    }

    function getMonthLabel(m) {
        const parts = m.split('-');
        return `${parts[0]}년 ${parseInt(parts[1])}월`;
    }

    function getSubPeriodLabel(periodType, p) {
        if (periodType === 'yearly') return getYearLabel(p);
        if (periodType === 'monthly') return getMonthLabel(p);
        return getQuarterLabel(p);
    }

    function getFilteredData(data) {
        if (!Array.isArray(data)) return [];
        const dateRegex = /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/;
        const validData = data.filter(item => {
            if (!item || !item.date) return false;
            const cleanDate = String(item.date).trim().replace(/^\ufeff/, '');
            if (['카드사', '조회일', '거래일자', '총계', '소계', '합계', '일별 승인내역', '일별승인내역', '회원ID', '가맹점'].some(kw => cleanDate.includes(kw))) return false;
            return dateRegex.test(cleanDate) || /^\d{8}$/.test(cleanDate);
        });

        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) return validData;

        return validData.filter(item => {
            const cleanDate = String(item.date).trim().replace(/^\ufeff/, '');
            if (state.currentPeriod === 'yearly') {
                return getYear(cleanDate) === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'monthly') {
                return getMonth(cleanDate) === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'quarterly') {
                return getQuarter(cleanDate) === state.selectedSubPeriod;
            }
            return true;
        });
    }

    function getAvailablePeriods(periodType) {
        const dateRegex = /^\d{4}[-/]\d{2}[-/]\d{2}/;
        const monthRegex = /^\d{4}-\d{2}/;
        const allDates = [
            ...state.salesData.map(d => d.date),
            ...state.cardSalesData.map(d => d.date),
            ...state.purchaseData.map(d => d.date)
        ].filter(d => d && dateRegex.test(d.trim().replace(/^\ufeff/, '')));

        const periods = new Set();
        allDates.forEach(d => {
            const cleanD = d.trim().replace(/^\ufeff/, '');
            if (periodType === 'yearly') {
                const y = getYear(cleanD);
                if (y) periods.add(y);
            } else if (periodType === 'monthly') {
                periods.add(getMonth(cleanD));
            } else if (periodType === 'quarterly') {
                periods.add(getQuarter(cleanD));
            }
        });

        // 고정지출 데이터(인건비)의 날짜 추가
        state.fixedLaborData.forEach(d => {
            if (d.month) {
                const m = d.month.match(/(\d+)년\s+(\d+)월/);
                if (m) {
                    const ym = `${m[1]}-${String(m[2]).padStart(2, '0')}`;
                    if (periodType === 'yearly') {
                        periods.add(m[1]);
                    } else if (periodType === 'monthly') {
                        periods.add(ym);
                    } else if (periodType === 'quarterly') {
                        const q = Math.ceil(parseInt(m[2], 10) / 3);
                        periods.add(`${m[1]}-Q${q}`);
                    }
                }
            }
        });

        // 고정지출 데이터(사무실)의 날짜 추가
        state.fixedOfficeData.forEach(d => {
            if (d.month && monthRegex.test(d.month)) {
                if (periodType === 'yearly') {
                    periods.add(d.month.substring(0, 4));
                } else if (periodType === 'monthly') {
                    periods.add(d.month);
                } else if (periodType === 'quarterly') {
                    const parts = d.month.split('-');
                    const q = Math.ceil(parseInt(parts[1], 10) / 3);
                    periods.add(`${parts[0]}-Q${q}`);
                }
            }
        });

        // 고정지출 데이터(고정거래처)의 날짜 추가
        state.fixedVendorData.forEach(d => {
            if (d.month && monthRegex.test(d.month)) {
                if (periodType === 'yearly') {
                    periods.add(d.month.substring(0, 4));
                } else if (periodType === 'monthly') {
                    periods.add(d.month);
                } else if (periodType === 'quarterly') {
                    const parts = d.month.split('-');
                    const q = Math.ceil(parseInt(parts[1], 10) / 3);
                    periods.add(`${parts[0]}-Q${q}`);
                }
            }
        });

        // 부가세 신용카드 매입 누계 데이터의 날짜 추가
        state.vatCardData.forEach(d => {
            if (d.month && monthRegex.test(d.month)) {
                if (periodType === 'yearly') {
                    periods.add(d.month.substring(0, 4));
                } else if (periodType === 'monthly') {
                    periods.add(d.month);
                } else if (periodType === 'quarterly') {
                    const parts = d.month.split('-');
                    const q = Math.ceil(parseInt(parts[1], 10) / 3);
                    periods.add(`${parts[0]}-Q${q}`);
                }
            }
        });

        // EXT 재고관리 뷰에서는 EXT 판매현황 날짜도 포함
        if (state.currentView === 'ext-inventory') {
            (state.extInvSalesData || []).forEach(d => {
                if (!d.dateNo) return;
                const m = String(d.dateNo).trim().match(/^(\d{4})[/-](\d{2})/);
                if (!m) return;
                if (periodType === 'yearly') periods.add(m[1]);
                else if (periodType === 'monthly') periods.add(`${m[1]}-${m[2]}`);
                else if (periodType === 'quarterly') periods.add(`${m[1]}-Q${Math.ceil(parseInt(m[2], 10) / 3)}`);
            });
        }

        // NGS 재고관리 뷰에서는 2025/2026 매입·판매 날짜도 포함
        if (state.currentView === 'ngs-inventory') {
            [...(state.ngsInvPurchaseData || []), ...(state.ngsInvSalesData || [])].forEach(d => {
                if (periodType === 'yearly' && d.year) periods.add(d.year);
                else if (periodType === 'monthly' && d.month) periods.add(d.month);
                else if (periodType === 'quarterly' && d.quarter) periods.add(d.quarter);
            });
        }

        // TWIST 결산 뷰에서는 2024/2025/2026 매입·판매 날짜도 포함
        if (state.currentView === 'twist-settlement') {
            [...(state.twistPurchaseData || []), ...(state.twistSalesData || [])].forEach(d => {
                if (periodType === 'yearly' && d.year) periods.add(d.year);
                else if (periodType === 'monthly' && d.month) periods.add(d.month);
                else if (periodType === 'quarterly' && d.quarter) periods.add(d.quarter);
            });
        }

        // 연도별 모드에서는 현재 연도(예: 2026년, 2027년 1월 1일 이후 2027년)를 항상 선택지에 포함
        if (periodType === 'yearly') {
            periods.add(String(new Date().getFullYear()));
        }

        return [...periods].filter(Boolean).sort().reverse();
    }

    function getFilteredFixedData(data, isLabor = false) {
        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) return data;

        return data.filter(row => {
            let rowMonth = '';
            if (isLabor) {
                if (!row.month) return false;
                const m = row.month.match(/(\d+)년\s+(\d+)월/);
                if (m) {
                    rowMonth = `${m[1]}-${String(m[2]).padStart(2, '0')}`;
                } else {
                    rowMonth = row.month;
                }
            } else {
                rowMonth = row.month;
            }

            if (!rowMonth) return false;

            if (state.currentPeriod === 'yearly') {
                return rowMonth.substring(0, 4) === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'monthly') {
                return rowMonth === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'quarterly') {
                if (rowMonth.includes('-')) {
                    const parts = rowMonth.split('-');
                    const monthNum = parseInt(parts[1], 10);
                    const q = Math.ceil(monthNum / 3);
                    const qStr = `${parts[0]}-Q${q}`;
                    return qStr === state.selectedSubPeriod;
                }
            }
            return true;
        });
    }

    // ===== 고정지출 렌더 =====
    function renderFixedExpensesView() {
        populateLaborPersonFilter();
        renderFixedSummaryCards();
        renderFixedLaborTable();
        renderFixedOfficeTable();
        renderFixedVendorTable();
    }

    // 직원별 필터 옵션 구성
    function populateLaborPersonFilter() {
        const select = document.getElementById('fixed-labor-person-filter');
        if (!select) return;

        const personMap = new Map();

        // 1) 기본 직원 목록
        if (state.fixedLaborPeople && Array.isArray(state.fixedLaborPeople)) {
            state.fixedLaborPeople.forEach(p => {
                if (p.name) personMap.set(p.name, p.role || '');
            });
        }

        // 2) 실제 데이터
        if (state.fixedLaborData && Array.isArray(state.fixedLaborData)) {
            state.fixedLaborData.forEach(m => {
                if (m.items && Array.isArray(m.items)) {
                    m.items.forEach(i => {
                        if (i.name && !personMap.has(i.name)) {
                            personMap.set(i.name, i.role || '');
                        }
                    });
                }
            });
        }

        const currentVal = state.selectedLaborPerson || 'ALL';

        let optionsHtml = '<option value="ALL">전체 직원 (전체 보기)</option>';
        personMap.forEach((role, name) => {
            const label = role ? `${name} (${role})` : name;
            optionsHtml += `<option value="${name}" ${currentVal === name ? 'selected' : ''}>${label}</option>`;
        });

        select.innerHTML = optionsHtml;

        select.onchange = (e) => {
            state.selectedLaborPerson = e.target.value;
            renderFixedSummaryCards();
            renderFixedLaborTable();
        };
    }

    function renderFixedSummaryCards() {
        const container = document.getElementById('fixed-summary-cards');
        if (!container) return;

        const filteredLabor = getFilteredFixedData(state.fixedLaborData, true);
        const filteredOffice = getFilteredFixedData(state.fixedOfficeData, false);
        const filteredVendor = getFilteredFixedData(state.fixedVendorData, false);

        // 인건비 합산
        let laborTotal = 0;
        filteredLabor.forEach(m => {
            if (m.items) {
                m.items.forEach(i => { laborTotal += i.salary + i.ins + i.card; });
            }
        });

        // 사무실비용 합산 (세금+폰+렌탈+할부 = 사무실고정, 이자 = 금융이자)
        let officeFixed = 0, interestTotal = 0;
        filteredOffice.forEach(r => {
            state.fixedOfficeColumns.forEach(col => {
                const val = r[col.id] || 0;
                if (col.label.includes('이자')) {
                    interestTotal += val;
                } else {
                    officeFixed += val;
                }
            });
        });

        // 거래처 합산
        let vendorTotal = 0;
        filteredVendor.forEach(r => {
            state.fixedVendorColumns.forEach(col => {
                vendorTotal += r[col.id] || 0;
            });
        });

        const grandTotal = laborTotal + officeFixed + interestTotal + vendorTotal;
        const officeAndVendor = officeFixed + vendorTotal;

        const periodLabel = state.currentPeriod === 'all' ? '전체 기간' : '선택 기간';

        const selectedPerson = state.selectedLaborPerson || 'ALL';
        let laborCardTitle = `${periodLabel} 직원 총 인건비 지출`;
        let laborCardValue = formatCurrency(laborTotal);
        let laborCardSub = '급여 + 4대보험 + 법인카드 합계';

        if (selectedPerson !== 'ALL') {
            let personLaborTotal = 0;
            let pSalary = 0, pIns = 0, pCard = 0;
            filteredLabor.forEach(m => {
                if (m.items) {
                    m.items.filter(i => i.name === selectedPerson).forEach(i => {
                        personLaborTotal += (i.salary + i.ins + i.card);
                        pSalary += i.salary;
                        pIns += i.ins;
                        pCard += i.card;
                    });
                }
            });
            laborCardTitle = `${periodLabel} [${selectedPerson}] 인건비 지출`;
            laborCardValue = formatCurrency(personLaborTotal);
            laborCardSub = `급여 ${formatCurrency(pSalary)} + 4대보험 ${formatCurrency(pIns)} + 법인카드 ${formatCurrency(pCard)}`;
        }

        container.innerHTML = `
            ${createSummaryCard('#d4a373', '💰', `${periodLabel} 총 고정 지출 (인건비+사무실+이자)`, formatCurrency(grandTotal), '인건비 + 사무실 고정비 + 이자비용 합산')}
            ${createSummaryCard('#6b705c', '👥', laborCardTitle, laborCardValue, laborCardSub)}
            ${createSummaryCard('#a5a58d', '🏢', `${periodLabel} 사무실 전체 고정 지출`, formatCurrency(officeAndVendor), '세금, 법인폰, 렌탈비 + 거래처 고정비')}
            ${createSummaryCard('#b5838d', '📊', `${periodLabel} 총 금융 대출 이자비용`, formatCurrency(interestTotal), '소상공인, 기업은행, 기보, 신용대출 이자 합산')}
        `;
    }

    function renderFixedLaborTable() {
        const tbody = document.getElementById('fixed-labor-tbody');
        const tfoot = document.getElementById('fixed-labor-tfoot');
        if (!tbody || !tfoot) return;

        let html = '';
        let totalSalary = 0, totalIns = 0, totalCard = 0, grandTotal = 0;

        const filteredLabor = getFilteredFixedData(state.fixedLaborData, true);
        const selectedPerson = state.selectedLaborPerson || 'ALL';

        if (selectedPerson === 'ALL') {
            filteredLabor.forEach(monthData => {
                const rowCount = monthData.items.length;
                let monthTotal = monthData.items.reduce((s, i) => s + i.salary + i.ins + i.card, 0);
                
                let monthVal = '';
                const m = monthData.month.match(/(\d+)년\s+(\d+)월/);
                if (m) {
                    monthVal = `${m[1]}-${String(m[2]).padStart(2, '0')}`;
                }

                monthData.items.forEach((item, idx) => {
                    const itemTotal = item.salary + item.ins + item.card;
                    totalSalary += item.salary;
                    totalIns += item.ins;
                    totalCard += item.card;
                    grandTotal += itemTotal;
                    
                    html += `<tr>`;
                    if (idx === 0) {
                        html += `<td rowspan="${rowCount}" class="text-center" style="vertical-align:middle; font-weight:600;">${monthData.month}</td>`;
                    }
                    html += `
                        <td>${item.name}</td>
                        <td>${item.role}</td>
                        <td class="text-right">${formatCurrency(item.salary)}</td>
                        <td class="text-right" style="color:var(--text-secondary);">${formatCurrency(item.ins)}</td>
                        <td class="text-right" style="color:var(--accent-rose); font-weight:600;">${formatCurrency(item.card)}</td>
                        <td class="text-right font-bold">${formatCurrency(itemTotal)}</td>
                    `;
                    if (idx === 0) {
                        html += `<td rowspan="${rowCount}" class="text-center" style="vertical-align:middle; color:var(--accent-indigo); font-weight:700;">${formatCurrency(monthTotal)}</td>`;
                        html += `<td rowspan="${rowCount}" class="text-center" style="vertical-align:middle;">
                            <div style="display:flex; flex-direction:column; gap:4px; align-items:center;">
                                <button style="padding:4px 8px; font-size:0.75rem; border:1px solid var(--border); background:white; cursor:pointer; border-radius:4px;" onclick="window.editFixedExpense('labor', '${monthVal}')">수정</button>
                                <button style="padding:4px 8px; font-size:0.75rem; border:1px solid #fecaca; background:#fef2f2; color:#ef4444; cursor:pointer; border-radius:4px;" onclick="window.deleteFixedExpense('labor', '${monthVal}')">삭제</button>
                            </div>
                        </td>`;
                    }
                    html += `</tr>`;
                });
            });

            tbody.innerHTML = html;
            tfoot.innerHTML = `
                <tr>
                    <td colspan="3" class="text-center">전체 직원 총합계</td>
                    <td class="text-right">${formatCurrency(totalSalary)}</td>
                    <td class="text-right">${formatCurrency(totalIns)}</td>
                    <td class="text-right" style="color:var(--accent-rose);">${formatCurrency(totalCard)}</td>
                    <td class="text-right font-bold">${formatCurrency(grandTotal)}</td>
                    <td class="text-center font-bold" style="color:var(--accent-indigo);">${formatCurrency(grandTotal)}</td>
                    <td></td>
                </tr>
            `;
        } else {
            let matchCount = 0;
            filteredLabor.forEach(monthData => {
                let monthVal = '';
                const m = monthData.month.match(/(\d+)년\s+(\d+)월/);
                if (m) {
                    monthVal = `${m[1]}-${String(m[2]).padStart(2, '0')}`;
                }

                const personItems = (monthData.items || []).filter(i => i.name === selectedPerson);
                personItems.forEach(item => {
                    matchCount++;
                    const itemTotal = item.salary + item.ins + item.card;
                    totalSalary += item.salary;
                    totalIns += item.ins;
                    totalCard += item.card;
                    grandTotal += itemTotal;

                    html += `
                        <tr style="transition: background 0.15s ease;">
                            <td class="text-center" style="vertical-align:middle; font-weight:600;">${monthData.month}</td>
                            <td style="font-weight:700; color:var(--accent-indigo);">${item.name}</td>
                            <td><span style="display:inline-block; padding:2px 8px; border-radius:4px; background:var(--bg-secondary); font-size:0.8rem;">${item.role}</span></td>
                            <td class="text-right">${formatCurrency(item.salary)}</td>
                            <td class="text-right" style="color:var(--text-secondary);">${formatCurrency(item.ins)}</td>
                            <td class="text-right" style="color:var(--accent-rose); font-weight:600;">${formatCurrency(item.card)}</td>
                            <td class="text-right font-bold" style="color:var(--text-primary);">${formatCurrency(itemTotal)}</td>
                            <td class="text-center" style="color:var(--accent-indigo); font-weight:700;">${formatCurrency(itemTotal)}</td>
                            <td class="text-center" style="vertical-align:middle;">
                                <button style="padding:4px 8px; font-size:0.75rem; border:1px solid var(--border); background:white; cursor:pointer; border-radius:4px;" onclick="window.editFixedExpense('labor', '${monthVal}')">수정</button>
                            </td>
                        </tr>
                    `;
                });
            });

            if (matchCount === 0) {
                html = `<tr><td colspan="9" class="text-center" style="padding:30px; color:var(--text-secondary);">선택하신 기간 동안 [${selectedPerson}] 직원의 등록된 인건비 내역이 없습니다.</td></tr>`;
            }

            tbody.innerHTML = html;
            tfoot.innerHTML = `
                <tr style="background:rgba(99, 102, 241, 0.08);">
                    <td colspan="3" class="text-center" style="font-weight:800; color:var(--accent-indigo);">[${selectedPerson}] 기간 누적 총합계</td>
                    <td class="text-right" style="font-weight:700;">${formatCurrency(totalSalary)}</td>
                    <td class="text-right" style="color:var(--text-secondary); font-weight:700;">${formatCurrency(totalIns)}</td>
                    <td class="text-right" style="color:var(--accent-rose); font-weight:700;">${formatCurrency(totalCard)}</td>
                    <td class="text-right" style="font-weight:800; color:var(--text-primary);">${formatCurrency(grandTotal)}</td>
                    <td class="text-center" style="color:var(--accent-indigo); font-weight:800;">${formatCurrency(grandTotal)}</td>
                    <td></td>
                </tr>
            `;
        }
    }

    function renderFixedOfficeTable() {
        const thead = document.getElementById('fixed-office-thead');
        const tbody = document.getElementById('fixed-office-tbody');
        const tfoot = document.getElementById('fixed-office-tfoot');
        if (!thead || !tbody || !tfoot) return;

        // Render thead
        let theadHtml = `<tr>
            <th>년월</th>`;
        state.fixedOfficeColumns.forEach(col => {
            theadHtml += `<th class="text-right">${col.label}</th>`;
        });
        theadHtml += `
            <th class="text-right">월 합계</th>
            <th class="text-center">작업</th>
        </tr>`;
        thead.innerHTML = theadHtml;

        // Initialize column totals
        const colTotals = {};
        state.fixedOfficeColumns.forEach(col => { colTotals[col.id] = 0; });
        let grandTotal = 0;

        // Render tbody
        let html = '';
        const filteredOffice = getFilteredFixedData(state.fixedOfficeData, false);
        filteredOffice.forEach(row => {
            let rowTotal = 0;
            let rowHtml = `<tr>
                <td class="text-center" style="font-weight:600;">${row.month}</td>`;
            
            state.fixedOfficeColumns.forEach(col => {
                const val = row[col.id] || 0;
                rowTotal += val;
                colTotals[col.id] += val;

                const isInterest = col.label.includes('이자');
                const style = isInterest ? ' style="color:#d97706;"' : '';
                rowHtml += `<td class="text-right"${style}>${formatCurrency(val)}</td>`;
            });

            grandTotal += rowTotal;
            rowHtml += `
                <td class="text-right" style="color:var(--accent-indigo); font-weight:700;">${formatCurrency(rowTotal)}</td>
                <td class="text-center">
                    <button style="padding:4px 8px; font-size:0.75rem; border:1px solid var(--border); background:white; cursor:pointer; border-radius:4px;" onclick="window.editFixedExpense('office', '${row.month}')">수정</button>
                    <button style="padding:4px 8px; font-size:0.75rem; border:1px solid #fecaca; background:#fef2f2; color:#ef4444; cursor:pointer; border-radius:4px;" onclick="window.deleteFixedExpense('office', '${row.month}')">삭제</button>
                </td>
            </tr>`;
            html += rowHtml;
        });
        tbody.innerHTML = html;

        // Render tfoot
        let tfootHtml = `<tr>
            <td class="text-center">총합계</td>`;
        state.fixedOfficeColumns.forEach(col => {
            const isInterest = col.label.includes('이자');
            const style = isInterest ? ' style="color:#d97706;"' : '';
            tfootHtml += `<td class="text-right"${style}>${formatCurrency(colTotals[col.id])}</td>`;
        });
        tfootHtml += `
            <td class="text-right" style="color:var(--accent-indigo);">${formatCurrency(grandTotal)}</td>
            <td></td>
        </tr>`;
        tfoot.innerHTML = tfootHtml;
    }

    function renderFixedVendorTable() {
        const thead = document.getElementById('fixed-vendor-thead');
        const tbody = document.getElementById('fixed-vendor-tbody');
        const tfoot = document.getElementById('fixed-vendor-tfoot');
        if (!thead || !tbody || !tfoot) return;

        // Render thead
        let theadHtml = `<tr>
            <th>년월</th>`;
        state.fixedVendorColumns.forEach(col => {
            theadHtml += `<th class="text-right">${col.label}</th>`;
        });
        theadHtml += `
            <th class="text-right">월 합계</th>
            <th class="text-center">작업</th>
        </tr>`;
        thead.innerHTML = theadHtml;

        // Initialize column totals
        const colTotals = {};
        state.fixedVendorColumns.forEach(col => { colTotals[col.id] = 0; });
        let grandTotal = 0;

        // Render tbody
        let html = '';
        const filteredVendor = getFilteredFixedData(state.fixedVendorData, false);
        filteredVendor.forEach(row => {
            let rowTotal = 0;
            let rowHtml = `<tr>
                <td class="text-center" style="font-weight:600;">${row.month}</td>`;
            
            state.fixedVendorColumns.forEach(col => {
                const val = row[col.id] || 0;
                rowTotal += val;
                colTotals[col.id] += val;
                rowHtml += `<td class="text-right">${formatCurrency(val)}</td>`;
            });

            grandTotal += rowTotal;
            rowHtml += `
                <td class="text-right" style="color:var(--accent-indigo); font-weight:700;">${formatCurrency(rowTotal)}</td>
                <td class="text-center">
                    <button style="padding:4px 8px; font-size:0.75rem; border:1px solid var(--border); background:white; cursor:pointer; border-radius:4px;" onclick="window.editFixedExpense('vendor', '${row.month}')">수정</button>
                    <button style="padding:4px 8px; font-size:0.75rem; border:1px solid #fecaca; background:#fef2f2; color:#ef4444; cursor:pointer; border-radius:4px;" onclick="window.deleteFixedExpense('vendor', '${row.month}')">삭제</button>
                </td>
            </tr>`;
            html += rowHtml;
        });
        tbody.innerHTML = html;

        // Render tfoot
        let tfootHtml = `<tr>
            <td class="text-center">총합계</td>`;
        state.fixedVendorColumns.forEach(col => {
            tfootHtml += `<td class="text-right">${formatCurrency(colTotals[col.id])}</td>`;
        });
        tfootHtml += `
            <td class="text-right" style="color:var(--accent-indigo);">${formatCurrency(grandTotal)}</td>
            <td></td>
        </tr>`;
        tfoot.innerHTML = tfootHtml;
    }

    function getLastMonthFixedData(type, monthVal) {
        if (!monthVal) return null;

        if (type === 'labor') {
            return state.fixedLaborData.find(d => {
                return d.items && d.items.some(i => (i.salary + i.ins + i.card) > 0);
            }) || null;
        } else if (type === 'office') {
            return state.fixedOfficeData.find(r => {
                let sum = 0;
                state.fixedOfficeColumns.forEach(col => { sum += r[col.id] || 0; });
                return sum > 0;
            }) || null;
        } else if (type === 'vendor') {
            return state.fixedVendorData.find(r => {
                let sum = 0;
                state.fixedVendorColumns.forEach(col => { sum += r[col.id] || 0; });
                return sum > 0;
            }) || null;
        }
        return null;
    }

    function buildFixedRegFields(type, prefillData) {
        const fieldsEl = document.getElementById('fixed-reg-fields');
        if (!fieldsEl) return;
        const inputStyle = 'width:100%; padding:8px 10px; border:1px solid var(--border-light); border-radius:var(--radius-md); font-size:0.9rem; box-sizing:border-box; text-align:right; background:var(--bg-secondary); color:var(--text-primary);';
        const labelStyle = 'font-size:0.8rem; font-weight:600; color:var(--text-secondary); margin-bottom:4px; display:block;';
        const hintStyle = 'font-size:0.75rem; color:var(--accent-indigo); margin-top:2px;';

        if (type === 'labor') {
            let h = '';
            if (prefillData) {
                h += `<div style="padding:8px 12px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:var(--radius-md); margin-bottom:12px; font-size:0.82rem; color:#15803d; font-weight:600;">📋 지난달 금액이 자동으로 입력되었습니다. 수정 후 저장해 주세요.</div>`;
            }
            h += '<div style="display:flex; flex-direction:column; gap:16px;">';
            state.fixedLaborPeople.forEach((p, i) => {
                const prev = prefillData && prefillData.items ? prefillData.items.find(item => item.name === p.name) : null;
                const salaryVal = prev ? prev.salary : '';
                const insVal = prev ? prev.ins : '';
                const cardVal = prev ? prev.card : '';
                h += `<div style="padding:14px; border:1px solid var(--border-light); border-radius:var(--radius-md); background:var(--bg-primary);">
                    <div style="font-weight:700; margin-bottom:10px; font-size:0.95rem;">${p.name} <span style="font-weight:400; color:var(--text-secondary); font-size:0.85rem;">(${p.role})</span></div>
                    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px;">
                        <div><label style="${labelStyle}">급여</label><input type="text" id="labor-salary-${i}" value="${salaryVal}" placeholder="0" style="${inputStyle}"></div>
                        <div><label style="${labelStyle}">4대보험</label><input type="text" id="labor-ins-${i}" value="${insVal}" placeholder="0" style="${inputStyle}"></div>
                        <div><label style="${labelStyle}">법인카드</label><input type="text" id="labor-card-${i}" value="${cardVal}" placeholder="0" style="${inputStyle}"></div>
                    </div>
                </div>`;
            });
            h += '</div>';
            fieldsEl.innerHTML = h;
        } else if (type === 'office') {
            let h = '';
            if (prefillData) {
                h += `<div style="padding:8px 12px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:var(--radius-md); margin-bottom:12px; font-size:0.82rem; color:#15803d; font-weight:600;">📋 지난달 금액이 자동으로 입력되었습니다. 수정 후 저장해 주세요.</div>`;
            }
            h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">';
            state.fixedOfficeColumns.forEach(col => {
                const val = prefillData ? (prefillData[col.id] || '') : '';
                h += `<div><label style="${labelStyle}">${col.label}</label><input type="text" id="office-${col.id}" value="${val}" placeholder="0" style="${inputStyle}"></div>`;
            });
            h += '</div>';
            fieldsEl.innerHTML = h;
        } else if (type === 'vendor') {
            let h = '';
            if (prefillData) {
                h += `<div style="padding:8px 12px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:var(--radius-md); margin-bottom:12px; font-size:0.82rem; color:#15803d; font-weight:600;">📋 지난달 금액이 자동으로 입력되었습니다. 수정 후 저장해 주세요.</div>`;
            }
            h += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">';
            state.fixedVendorColumns.forEach(col => {
                const val = prefillData ? (prefillData[col.id] || '') : '';
                h += `<div><label style="${labelStyle}">${col.label}</label><input type="text" id="vendor-${col.id}" value="${val}" placeholder="0" style="${inputStyle}"></div>`;
            });
            h += '</div>';
            fieldsEl.innerHTML = h;
        }
    }

    function refreshFixedRegFields() {
        const typeSelect = document.getElementById('fixed-reg-type');
        const monthInput = document.getElementById('fixed-reg-month');
        if (!typeSelect || !monthInput) return;
        const prevData = getLastMonthFixedData(typeSelect.value, monthInput.value);
        buildFixedRegFields(typeSelect.value, prevData);
    }

    function getNumVal(id) {
        const el = document.getElementById(id);
        if (!el) return 0;
        return parseInt(el.value.replace(/[,\s]/g, ''), 10) || 0;
    }

    function saveFixedRegistration() {
        const monthInput = document.getElementById('fixed-reg-month');
        const typeSelect = document.getElementById('fixed-reg-type');
        const errorEl = document.getElementById('fixed-reg-error');
        if (!monthInput || !typeSelect) return;

        const monthVal = monthInput.value;
        if (!monthVal) {
            errorEl.textContent = '등록 연월을 선택해 주세요.';
            errorEl.style.display = 'block';
            return;
        }

        const type = typeSelect.value;
        errorEl.style.display = 'none';

        if (type === 'labor') {
            const parts = monthVal.split('-');
            const monthLabel = `${parts[0]}년 ${parseInt(parts[1], 10)}월`;

            const exists = state.fixedLaborData.findIndex(d => d.month === monthLabel);
            const items = state.fixedLaborPeople.map((p, i) => {
                return {
                    name: p.name,
                    role: p.role,
                    salary: getNumVal(`labor-salary-${i}`),
                    ins: getNumVal(`labor-ins-${i}`),
                    card: getNumVal(`labor-card-${i}`)
                };
            });
            const newEntry = {
                month: monthLabel,
                items: items
            };
            if (exists >= 0) {
                state.fixedLaborData[exists] = newEntry;
            } else {
                state.fixedLaborData.unshift(newEntry);
            }
            localStorage.setItem('fixed_labor_data', JSON.stringify(state.fixedLaborData));
            toggleFixedTab('labor');

        } else if (type === 'office') {
            const exists = state.fixedOfficeData.findIndex(d => d.month === monthVal);
            const newEntry = { month: monthVal };
            state.fixedOfficeColumns.forEach(col => {
                newEntry[col.id] = getNumVal(`office-${col.id}`);
            });
            if (exists >= 0) {
                state.fixedOfficeData[exists] = newEntry;
            } else {
                state.fixedOfficeData.unshift(newEntry);
            }
            localStorage.setItem('fixed_office_data', JSON.stringify(state.fixedOfficeData));
            toggleFixedTab('office');

        } else if (type === 'vendor') {
            const exists = state.fixedVendorData.findIndex(d => d.month === monthVal);
            const newEntry = { month: monthVal };
            state.fixedVendorColumns.forEach(col => {
                newEntry[col.id] = getNumVal(`vendor-${col.id}`);
            });
            if (exists >= 0) {
                state.fixedVendorData[exists] = newEntry;
            } else {
                state.fixedVendorData.unshift(newEntry);
            }
            localStorage.setItem('fixed_vendor_data', JSON.stringify(state.fixedVendorData));
            toggleFixedTab('vendor');
        }

        // 모달 닫고 뷰 다시 렌더
        document.getElementById('fixed-register-modal').classList.remove('active');
        renderFixedExpensesView();
    }

    function openFixedRegisterModal(type = null, month = null, isEdit = false) {
        const modal = document.getElementById('fixed-register-modal');
        const monthInput = document.getElementById('fixed-reg-month');
        const typeSelect = document.getElementById('fixed-reg-type');
        const errorEl = document.getElementById('fixed-reg-error');
        const titleEl = modal.querySelector('.modal-header h3') || modal.querySelector('h3');

        if (isEdit) {
            if (titleEl) titleEl.textContent = '✏️ 고정지출 수정';
            monthInput.disabled = true;
            typeSelect.disabled = true;
            monthInput.value = month;
            typeSelect.value = type;

            // Get the specific data for prefilling
            let rowData = null;
            if (type === 'labor') {
                const label = month.split('-');
                const monthLabel = `${label[0]}년 ${parseInt(label[1], 10)}월`;
                rowData = state.fixedLaborData.find(d => d.month === monthLabel);
            } else if (type === 'office') {
                rowData = state.fixedOfficeData.find(d => d.month === month);
            } else if (type === 'vendor') {
                rowData = state.fixedVendorData.find(d => d.month === month);
            }
            buildFixedRegFields(type, rowData);
        } else {
            if (titleEl) titleEl.textContent = '📋 새로운 월별 고정지출 등록';
            monthInput.disabled = false;
            typeSelect.disabled = false;

            if (type) {
                typeSelect.value = type;
            } else {
                const activeBtn = document.querySelector('#btn-fixed-labor.active, #btn-fixed-office.active, #btn-fixed-vendor.active');
                if (activeBtn) {
                    if (activeBtn.id === 'btn-fixed-labor') typeSelect.value = 'labor';
                    else if (activeBtn.id === 'btn-fixed-office') typeSelect.value = 'office';
                    else if (activeBtn.id === 'btn-fixed-vendor') typeSelect.value = 'vendor';
                }
            }

            if (month) {
                monthInput.value = month;
            } else {
                const now = new Date();
                monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            }

            refreshFixedRegFields();
        }

        errorEl.style.display = 'none';
        modal.classList.add('active');
    }

    window.editFixedExpense = function(type, month) {
        openFixedRegisterModal(type, month, true);
    };

    window.deleteFixedExpense = function(type, month) {
        const parts = month.split('-');
        const monthLabel = type === 'labor' ? `${parts[0]}년 ${parseInt(parts[1], 10)}월` : month;

        if (confirm(`${monthLabel} 데이터를 삭제하시겠습니까?`)) {
            if (type === 'labor') {
                state.fixedLaborData = state.fixedLaborData.filter(d => d.month !== monthLabel);
                localStorage.setItem('fixed_labor_data', JSON.stringify(state.fixedLaborData));
            } else if (type === 'office') {
                state.fixedOfficeData = state.fixedOfficeData.filter(d => d.month !== month);
                localStorage.setItem('fixed_office_data', JSON.stringify(state.fixedOfficeData));
            } else if (type === 'vendor') {
                state.fixedVendorData = state.fixedVendorData.filter(d => d.month !== month);
                localStorage.setItem('fixed_vendor_data', JSON.stringify(state.fixedVendorData));
            }
            renderFixedExpensesView();
        }
    };

    function openFixedNewItemModal() {
        const modal = document.getElementById('fixed-new-item-modal');
        if (modal) {
            modal.classList.add('active');
            document.getElementById('fixed-new-labor-name').value = '';
            document.getElementById('fixed-new-labor-role').value = '';
            document.getElementById('fixed-new-general-name').value = '';
            document.getElementById('fixed-new-item-error').style.display = 'none';
            handleNewItemCategoryChange();
        }
    }

    function closeFixedNewItemModal() {
        const modal = document.getElementById('fixed-new-item-modal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    function handleNewItemCategoryChange() {
        const categorySelect = document.getElementById('fixed-new-item-category');
        const laborFields = document.getElementById('new-item-labor-fields');
        const generalFields = document.getElementById('new-item-general-fields');
        const generalLabel = document.getElementById('new-item-general-label');
        if (!categorySelect || !laborFields || !generalFields || !generalLabel) return;

        const val = categorySelect.value;
        if (val === 'labor') {
            laborFields.style.display = 'block';
            generalFields.style.display = 'none';
        } else {
            laborFields.style.display = 'none';
            generalFields.style.display = 'block';
            if (val === 'office') {
                generalLabel.textContent = '사무실비용 항목 이름';
            } else {
                generalLabel.textContent = '거래처 이름';
            }
        }
    }

    function saveFixedNewItem() {
        const categorySelect = document.getElementById('fixed-new-item-category');
        const errorEl = document.getElementById('fixed-new-item-error');
        if (!categorySelect || !errorEl) return;

        const type = categorySelect.value;
        errorEl.style.display = 'none';

        if (type === 'labor') {
            const name = document.getElementById('fixed-new-labor-name').value.trim();
            const role = document.getElementById('fixed-new-labor-role').value.trim();
            if (!name || !role) {
                errorEl.textContent = '이름과 직급을 모두 입력해 주세요.';
                errorEl.style.display = 'block';
                return;
            }
            state.fixedLaborPeople.push({ name, role });
            localStorage.setItem('fixed_labor_people', JSON.stringify(state.fixedLaborPeople));
            showToast('✅ 신규 직원이 등록되었습니다.');
        } else if (type === 'office') {
            const name = document.getElementById('fixed-new-general-name').value.trim();
            if (!name) {
                errorEl.textContent = '항목 이름을 입력해 주세요.';
                errorEl.style.display = 'block';
                return;
            }
            const id = 'office_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
            state.fixedOfficeColumns.push({ id, label: name });
            localStorage.setItem('fixed_office_columns', JSON.stringify(state.fixedOfficeColumns));
            showToast('✅ 사무실비용 항목이 등록되었습니다.');
        } else if (type === 'vendor') {
            const name = document.getElementById('fixed-new-general-name').value.trim();
            if (!name) {
                errorEl.textContent = '거래처 이름을 입력해 주세요.';
                errorEl.style.display = 'block';
                return;
            }
            const id = 'vendor_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
            state.fixedVendorColumns.push({ id, label: name });
            localStorage.setItem('fixed_vendor_columns', JSON.stringify(state.fixedVendorColumns));
            showToast('✅ 고정 거래처가 등록되었습니다.');
        }

        closeFixedNewItemModal();
        renderFixedExpensesView();
    }

    function bindFixedExpenseEvents() {
        // 등록 버튼
        const regBtn = document.getElementById('btn-fixed-register');
        if (regBtn) {
            regBtn.addEventListener('click', openFixedRegisterModal);
        }

        // 모달 닫기
        const closeBtn = document.getElementById('fixed-register-modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                document.getElementById('fixed-register-modal').classList.remove('active');
            });
        }
        const modalOverlay = document.getElementById('fixed-register-modal');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', e => {
                if (e.target === e.currentTarget) {
                    modalOverlay.classList.remove('active');
                }
            });
        }

        // 구분 변경 시 필드 재생성 (지난달 데이터 프리필)
        const typeSelect = document.getElementById('fixed-reg-type');
        if (typeSelect) {
            typeSelect.addEventListener('change', refreshFixedRegFields);
        }

        // 월 변경 시 해당 월의 지난달 데이터로 프리필
        const monthInput = document.getElementById('fixed-reg-month');
        if (monthInput) {
            monthInput.addEventListener('change', refreshFixedRegFields);
        }

        // 저장
        const saveBtn = document.getElementById('btn-fixed-reg-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', saveFixedRegistration);
        }

        // --- 신규등록 항목/직원 모달 이벤트 ---
        const newItemBtn = document.getElementById('btn-fixed-new-item');
        if (newItemBtn) {
            newItemBtn.addEventListener('click', openFixedNewItemModal);
        }

        const newItemCloseBtn = document.getElementById('fixed-new-item-modal-close');
        if (newItemCloseBtn) {
            newItemCloseBtn.addEventListener('click', closeFixedNewItemModal);
        }

        const newItemOverlay = document.getElementById('fixed-new-item-modal');
        if (newItemOverlay) {
            newItemOverlay.addEventListener('click', e => {
                if (e.target === e.currentTarget) {
                    closeFixedNewItemModal();
                }
            });
        }

        const newItemCategory = document.getElementById('fixed-new-item-category');
        if (newItemCategory) {
            newItemCategory.addEventListener('change', handleNewItemCategoryChange);
        }

        const newItemSaveBtn = document.getElementById('btn-fixed-new-item-save');
        if (newItemSaveBtn) {
            newItemSaveBtn.addEventListener('click', saveFixedNewItem);
        }
    }

    function bindVatRegEvents() {
        const monthInput = document.getElementById('vat-reg-month');
        const dedCountInput = document.getElementById('vat-reg-ded-count');
        const dedTotalInput = document.getElementById('vat-reg-ded-total');
        const dedSupplyInput = document.getElementById('vat-reg-ded-supply');
        const dedTaxInput = document.getElementById('vat-reg-ded-tax');
        const totCountInput = document.getElementById('vat-reg-tot-count');
        const totTotalInput = document.getElementById('vat-reg-tot-total');
        const totSupplyInput = document.getElementById('vat-reg-tot-supply');
        const totTaxInput = document.getElementById('vat-reg-tot-tax');
        const saveBtn = document.getElementById('btn-vat-reg-save');
        const clearBtn = document.getElementById('btn-vat-reg-clear');

        const regBtn = document.getElementById('btn-vat-register');
        const modal = document.getElementById('vat-register-modal');
        const closeBtn = document.getElementById('vat-register-modal-close');

        if (!monthInput || !saveBtn || !clearBtn) return;

        // 모달 열기
        if (regBtn && modal) {
            regBtn.addEventListener('click', () => {
                const now = new Date();
                monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
                monthInput.dispatchEvent(new Event('change'));
                modal.classList.add('active');
            });
        }

        // 모달 닫기 (X 버튼)
        if (closeBtn && modal) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }

        // 모달 닫기 (바깥 오버레이 클릭)
        if (modal) {
            modal.addEventListener('click', e => {
                if (e.target === e.currentTarget) {
                    modal.classList.remove('active');
                }
            });
        }

        // 월 변경 시 기존 데이터 있으면 프리필
        monthInput.addEventListener('change', e => {
            const selectedMonth = e.target.value; // YYYY-MM
            if (selectedMonth) {
                const row = state.vatCardData.find(r => r.month === selectedMonth);
                if (row) {
                    dedCountInput.value = formatCommaNumber(row.dedCount !== undefined ? row.dedCount : 0);
                    if (dedTotalInput) dedTotalInput.value = formatCommaNumber(row.dedTotal !== undefined ? row.dedTotal : ((row.dedSupply || 0) + (row.dedTax || 0)));
                    dedSupplyInput.value = formatCommaNumber(row.dedSupply !== undefined ? row.dedSupply : 0);
                    dedTaxInput.value = formatCommaNumber(row.dedTax !== undefined ? row.dedTax : 0);
                    totCountInput.value = formatCommaNumber(row.totCount !== undefined ? row.totCount : 0);
                    if (totTotalInput) totTotalInput.value = formatCommaNumber(row.totTotal !== undefined ? row.totTotal : ((row.totSupply || 0) + (row.totTax || 0)));
                    totSupplyInput.value = formatCommaNumber(row.totSupply !== undefined ? row.totSupply : 0);
                    totTaxInput.value = formatCommaNumber(row.totTax !== undefined ? row.totTax : 0);
                } else {
                    // 데이터 없으면 비움
                    dedCountInput.value = '';
                    if (dedTotalInput) dedTotalInput.value = '';
                    dedSupplyInput.value = '';
                    dedTaxInput.value = '';
                    totCountInput.value = '';
                    if (totTotalInput) totTotalInput.value = '';
                    totSupplyInput.value = '';
                    totTaxInput.value = '';
                }
            }
        });

        // 건수 입력 콤마 포맷팅
        dedCountInput.addEventListener('input', e => formatInputWithCursor(e.target));
        totCountInput.addEventListener('input', e => formatInputWithCursor(e.target));

        // 공제대상 - 총금액 입력 시 공급가액, 세액 자동 분리 계산
        if (dedTotalInput) {
            dedTotalInput.addEventListener('input', e => {
                formatInputWithCursor(e.target);
                const raw = e.target.value.trim();
                if (raw === '' || raw === '-') {
                    dedSupplyInput.value = '';
                    dedTaxInput.value = '';
                    return;
                }
                const total = parseCommaNumber(raw);
                const supply = Math.round(total / 1.1);
                const tax = total - supply;
                dedSupplyInput.value = formatCommaNumber(supply);
                dedTaxInput.value = formatCommaNumber(tax);
            });
        }

        // 공제대상 - 공급가액 입력 시 세액 및 총금액 자동 계산
        dedSupplyInput.addEventListener('input', e => {
            formatInputWithCursor(e.target);
            const raw = e.target.value.trim();
            if (raw === '' || raw === '-') {
                dedTaxInput.value = '';
                if (dedTotalInput) dedTotalInput.value = '';
                return;
            }
            const supply = parseCommaNumber(raw);
            const tax = Math.round(supply * 0.1);
            dedTaxInput.value = formatCommaNumber(tax);
            if (dedTotalInput) dedTotalInput.value = formatCommaNumber(supply + tax);
        });

        // 공제대상 - 세액 직접 수정 시 총금액 재계산
        dedTaxInput.addEventListener('input', e => {
            formatInputWithCursor(e.target);
            const supply = parseCommaNumber(dedSupplyInput.value);
            const tax = parseCommaNumber(e.target.value);
            if (dedTotalInput) dedTotalInput.value = formatCommaNumber(supply + tax);
        });

        // 전체 - 총금액 입력 시 공급가액, 세액 자동 분리 계산
        if (totTotalInput) {
            totTotalInput.addEventListener('input', e => {
                formatInputWithCursor(e.target);
                const raw = e.target.value.trim();
                if (raw === '' || raw === '-') {
                    totSupplyInput.value = '';
                    totTaxInput.value = '';
                    return;
                }
                const total = parseCommaNumber(raw);
                const supply = Math.round(total / 1.1);
                const tax = total - supply;
                totSupplyInput.value = formatCommaNumber(supply);
                totTaxInput.value = formatCommaNumber(tax);
            });
        }

        // 전체 - 공급가액 입력 시 세액 및 총금액 자동 계산
        totSupplyInput.addEventListener('input', e => {
            formatInputWithCursor(e.target);
            const raw = e.target.value.trim();
            if (raw === '' || raw === '-') {
                totTaxInput.value = '';
                if (totTotalInput) totTotalInput.value = '';
                return;
            }
            const supply = parseCommaNumber(raw);
            const tax = Math.round(supply * 0.1);
            totTaxInput.value = formatCommaNumber(tax);
            if (totTotalInput) totTotalInput.value = formatCommaNumber(supply + tax);
        });

        // 전체 - 세액 직접 수정 시 총금액 재계산
        totTaxInput.addEventListener('input', e => {
            formatInputWithCursor(e.target);
            const supply = parseCommaNumber(totSupplyInput.value);
            const tax = parseCommaNumber(e.target.value);
            if (totTotalInput) totTotalInput.value = formatCommaNumber(supply + tax);
        });

        // 비우기 버튼
        clearBtn.addEventListener('click', () => {
            monthInput.value = '';
            dedCountInput.value = '';
            if (dedTotalInput) dedTotalInput.value = '';
            dedSupplyInput.value = '';
            dedTaxInput.value = '';
            totCountInput.value = '';
            if (totTotalInput) totTotalInput.value = '';
            totSupplyInput.value = '';
            totTaxInput.value = '';
        });

        // 저장 버튼
        saveBtn.addEventListener('click', () => {
            const monthVal = monthInput.value;
            if (!monthVal) {
                alert('등록할 연월을 선택해 주세요.');
                monthInput.focus();
                return;
            }

            const dedCount = parseCommaNumber(dedCountInput.value);
            const dedSupply = parseCommaNumber(dedSupplyInput.value);
            const dedTax = parseCommaNumber(dedTaxInput.value);
            const dedTotal = dedTotalInput && dedTotalInput.value.trim() !== '' ? parseCommaNumber(dedTotalInput.value) : (dedSupply + dedTax);

            const totCount = parseCommaNumber(totCountInput.value);
            const totSupply = parseCommaNumber(totSupplyInput.value);
            const totTax = parseCommaNumber(totTaxInput.value);
            const totTotal = totTotalInput && totTotalInput.value.trim() !== '' ? parseCommaNumber(totTotalInput.value) : (totSupply + totTax);

            let row = state.vatCardData.find(r => r.month === monthVal);
            if (row) {
                row.dedCount = dedCount;
                row.dedSupply = dedSupply;
                row.dedTax = dedTax;
                row.dedTotal = dedTotal;
                row.totCount = totCount;
                row.totSupply = totSupply;
                row.totTax = totTax;
                row.totTotal = totTotal;
            } else {
                state.vatCardData.push({
                    month: monthVal,
                    dedCount,
                    dedSupply,
                    dedTax,
                    dedTotal,
                    totCount,
                    totSupply,
                    totTax,
                    totTotal
                });
            }

            // 날짜순 정렬
            state.vatCardData.sort((a, b) => a.month.localeCompare(b.month));

            // 로컬 스토리지 저장
            localStorage.setItem('vat_card_data', JSON.stringify(state.vatCardData));

            // 다시 렌더링
            renderVatView();

            // 배지 업데이트
            const badge = document.getElementById('badge-vat');
            if (badge) {
                badge.textContent = state.vatCardData.length;
            }

            // 모달 닫기
            if (modal) {
                modal.classList.remove('active');
            }

            showToast(`✅ ${monthVal} 신용카드 매입 내역이 저장되었습니다.`);
        });
    }

    // toggleFixedTab을 window에 노출 (inline onclick에서 호출)
    window.toggleFixedTab = function(type) {
        const btnLabor = document.getElementById('btn-fixed-labor');
        const btnOffice = document.getElementById('btn-fixed-office');
        const btnVendor = document.getElementById('btn-fixed-vendor');
        const contLabor = document.getElementById('fixed-labor-container');
        const contOffice = document.getElementById('fixed-office-container');
        const contVendor = document.getElementById('fixed-vendor-container');

        [btnLabor, btnOffice, btnVendor].forEach(b => b && b.classList.remove('active'));
        [contLabor, contOffice, contVendor].forEach(c => { if(c) c.style.display = 'none'; });

        if(type === 'labor')  { if(btnLabor) btnLabor.classList.add('active');  if(contLabor) contLabor.style.display = 'block'; }
        if(type === 'office') { if(btnOffice) btnOffice.classList.add('active'); if(contOffice) contOffice.style.display = 'block'; }
        if(type === 'vendor') { if(btnVendor) btnVendor.classList.add('active'); if(contVendor) contVendor.style.display = 'block'; }
    };


    // ===== 서머리 카드 생성 =====
    function createSummaryCard(color, icon, label, value, sub) {
        return `
            <div class="summary-card ${color}">
                <div class="summary-card-icon">${icon}</div>
                <div class="summary-card-label">${label}</div>
                <div class="summary-card-value">${value}</div>
                ${sub ? `<div class="summary-card-sub">${sub}</div>` : ''}
            </div>
        `;
    }

    const ICONS = {
        sales: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
        card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
        purchase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>',
        profit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>',
        count: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
        tax: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
    };

    // ===== 대시보드 렌더 =====

    function renderSummaryCards() {
        const sales = getFilteredData(state.salesData);
        const cards = getFilteredData(state.cardSalesData);
        const purchases = getFilteredData(state.purchaseData);

        const totalSales = sales.reduce((s, r) => s + r.totalAmount, 0);
        const totalSupply = sales.reduce((s, r) => s + r.supplyAmount, 0);
        const totalSalesTax = sales.reduce((s, r) => s + r.taxAmount, 0);
        
        const totalCardSales = cards.reduce((s, r) => s + r.totalAmount, 0);
        const cardSalesTax = Math.round(totalCardSales / 11);
        const cardSalesSupply = totalCardSales - cardSalesTax;
        const totalCardCount = cards.reduce((s, r) => s + r.totalCount, 0);
        
        const totalPurchases = purchases.reduce((s, r) => s + r.totalAmount, 0);
        const totalPurchaseSupply = purchases.reduce((s, r) => s + r.supplyAmount, 0);
        const totalPurchaseTax = purchases.reduce((s, r) => s + r.taxAmount, 0);
        
        const combinedSales = totalSales + totalCardSales;
        const combinedSupply = totalSupply + cardSalesSupply;
        const combinedSalesTax = totalSalesTax + cardSalesTax;
        const combinedSalesCount = sales.length + totalCardCount;

        const profit = combinedSupply - totalPurchaseSupply;
        const profitRate = combinedSupply !== 0 ? ((profit / combinedSupply) * 100).toFixed(1) : '0.0';

        const html = [
            createSummaryCard('indigo', ICONS.sales, '총 매출 합계',
                formatCurrency(combinedSales),
                `<div>공급가액: ${formatCurrency(combinedSupply)} · 부가세: ${formatCurrency(combinedSalesTax)} · ${combinedSalesCount}건</div>
                <div class="summary-card-breakdown">
                    <span>매출: <strong>${formatCurrency(totalSales)}</strong> (${sales.length}건)</span>
                    <span class="breakdown-sep">·</span>
                    <span>카드매출: <strong>${formatCurrency(totalCardSales)}</strong> (${totalCardCount}건)</span>
                </div>`),
            createSummaryCard('rose', ICONS.purchase, '매입 합계',
                formatCurrency(totalPurchases),
                `공급가액: ${formatCurrency(totalPurchaseSupply)} · 부가세: ${formatCurrency(totalPurchaseTax)} · ${purchases.length}건`),
            createSummaryCard('emerald', ICONS.profit, '손익 (공급가액 기준)',
                formatCurrency(profit),
                profit >= 0
                    ? `<span class="positive">▲ 흑자 (${profitRate}%)</span>`
                    : `<span class="negative">▼ 적자 (${profitRate}%)</span>`)
        ].join('');

        document.getElementById('summary-cards').innerHTML = html;
    }

    function renderDashboard() {
        renderSummaryCards();
        if (state.currentPeriod === 'quarterly') {
            renderDashboardQuarterly();
        } else {
            renderDashboardMonthly();
        }
    }

    function formatShortCurrency(amount) {
        const abs = Math.abs(amount);
        const sign = amount < 0 ? '-' : '';
        if (abs >= 100000000) {
            return sign + (abs / 100000000).toFixed(1) + '억';
        } else if (abs >= 10000) {
            return sign + (abs / 10000).toFixed(1) + '만';
        }
        return sign + abs.toLocaleString();
    }

    function renderDashboardMonthly() {
        const months = new Set();
        const filterYear = (state.currentPeriod === 'yearly' && state.selectedSubPeriod) ? state.selectedSubPeriod : null;
        const addIfMatch = (dateStr) => {
            const m = getMonth(dateStr);
            if (!m) return;
            if (filterYear && !m.startsWith(`${filterYear}-`)) return;
            months.add(m);
        };
        state.salesData.forEach(r => addIfMatch(r.date));
        state.cardSalesData.forEach(r => addIfMatch(r.date));
        state.purchaseData.forEach(r => addIfMatch(r.date));
        const sortedMonths = [...months].sort();

        const salesByMonth = {};
        const purchasesByMonth = {};
        sortedMonths.forEach(m => { salesByMonth[m] = 0; purchasesByMonth[m] = 0; });
        state.salesData.forEach(r => {
            const m = getMonth(r.date);
            if (m && m in salesByMonth) salesByMonth[m] += r.totalAmount;
        });
        state.cardSalesData.forEach(r => {
            const m = getMonth(r.date);
            if (m && m in salesByMonth) salesByMonth[m] += r.totalAmount;
        });
        state.purchaseData.forEach(r => {
            const m = getMonth(r.date);
            if (m && m in purchasesByMonth) purchasesByMonth[m] += r.totalAmount;
        });

        const uniqueYears = new Set(sortedMonths.map(m => m.split('-')[0]));
        const hasMultipleYears = uniqueYears.size > 1;
        const profitData = sortedMonths.map(m => {
            const [yr, mo] = m.split('-');
            return {
                label: hasMultipleYears ? `${yr}.${parseInt(mo)}월` : `${parseInt(mo)}월`,
                sales: salesByMonth[m] || 0,
                purchases: purchasesByMonth[m] || 0,
                profit: (salesByMonth[m] || 0) - (purchasesByMonth[m] || 0),
                key: m
            };
        });

        const chartHeader = document.getElementById('dashboard-report-header-text');
        if (chartHeader) {
            if (filterYear) {
                chartHeader.innerHTML = `${filterYear}년 월별 현황입니다.`;
            } else if (uniqueYears.size === 1) {
                chartHeader.innerHTML = `${[...uniqueYears][0]}년 월별 현황입니다.`;
            } else {
                chartHeader.innerHTML = `전체 기간 월별 현황입니다.`;
            }
        }

        updateSalesTrendChart('dashboard-sales-trend-chart', profitData);
        updateReportTrendChart('dashboard-report-chart', profitData);
        renderSummaryTable(profitData);
    }

    function renderDashboardQuarterly() {
        const quarters = new Set();
        state.salesData.forEach(r => { const q = getQuarter(r.date); if (q) quarters.add(q); });
        state.cardSalesData.forEach(r => { const q = getQuarter(r.date); if (q) quarters.add(q); });
        state.purchaseData.forEach(r => { const q = getQuarter(r.date); if (q) quarters.add(q); });
        const sortedQuarters = [...quarters].sort();

        const salesByQ = {};
        const purchasesByQ = {};
        sortedQuarters.forEach(q => { salesByQ[q] = 0; purchasesByQ[q] = 0; });
        state.salesData.forEach(r => {
            const q = getQuarter(r.date);
            if (q) salesByQ[q] = (salesByQ[q] || 0) + r.totalAmount;
        });
        state.cardSalesData.forEach(r => {
            const q = getQuarter(r.date);
            if (q) salesByQ[q] = (salesByQ[q] || 0) + r.totalAmount;
        });
        state.purchaseData.forEach(r => {
            const q = getQuarter(r.date);
            if (q) purchasesByQ[q] = (purchasesByQ[q] || 0) + r.totalAmount;
        });

        const profitData = sortedQuarters.map(q => {
            const parts = q.split('-Q');
            return {
                label: parts[1] + '분기',
                sales: salesByQ[q] || 0,
                purchases: purchasesByQ[q] || 0,
                profit: (salesByQ[q] || 0) - (purchasesByQ[q] || 0),
                key: q
            };
        });

        const chartHeader = document.getElementById('dashboard-report-header-text');
        if (chartHeader) {
            chartHeader.innerHTML = `2026년 분기별 현황입니다.`;
        }

        updateSalesTrendChart('dashboard-sales-trend-chart', profitData);
        updateReportTrendChart('dashboard-report-chart', profitData);
        renderSummaryTable(profitData);
    }

    function renderSummaryTable(profitData) {
        const reversed = [...profitData].reverse();

        let rows = reversed.map(d => {
            const ratio = d.sales !== 0 ? ((d.profit / d.sales) * 100).toFixed(1) : '0.0';
            const profitCls = d.profit >= 0 ? 'profit-positive' : 'profit-negative';
            const ratioCls = parseFloat(ratio) >= 0 ? 'ratio-positive' : 'ratio-negative';

            return `
                <tr>
                    <td>${d.label}</td>
                    <td class="text-right">${d.sales.toLocaleString()}원</td>
                    <td class="text-right">${d.purchases.toLocaleString()}원</td>
                    <td class="text-right ${profitCls}">${d.profit.toLocaleString()}원</td>
                    <td class="text-right ${ratioCls}">${ratio}%</td>
                </tr>
            `;
        }).join('');

        const totalSales = profitData.reduce((s, d) => s + d.sales, 0);
        const totalPurchases = profitData.reduce((s, d) => s + d.purchases, 0);
        const totalProfit = totalSales - totalPurchases;
        const totalRatio = totalSales !== 0 ? ((totalProfit / totalSales) * 100).toFixed(1) : '0.0';
        const totalProfitCls = totalProfit >= 0 ? 'profit-positive' : 'profit-negative';
        const totalRatioCls = parseFloat(totalRatio) >= 0 ? 'ratio-positive' : 'ratio-negative';

        rows += `
            <tr class="total-row">
                <td>전체 합계</td>
                <td class="text-right">${totalSales.toLocaleString()}원</td>
                <td class="text-right">${totalPurchases.toLocaleString()}원</td>
                <td class="text-right ${totalProfitCls}">${totalProfit.toLocaleString()}원</td>
                <td class="text-right ${totalRatioCls}">${totalRatio}%</td>
            </tr>
        `;

        document.getElementById('summary-tbody').innerHTML = rows;
    }

    // ===== 매출 세부 렌더 =====
    function renderSalesView(searchTerm = '') {
        const data = getFilteredData(state.salesData);
        const filtered = searchTerm
            ? data.filter(r =>
                (r.buyerName && r.buyerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.itemName && r.itemName.toLowerCase().includes(searchTerm.toLowerCase())))
            : data;

        const totalAmount = filtered.reduce((s, r) => s + r.totalAmount, 0);
        const totalSupply = filtered.reduce((s, r) => s + r.supplyAmount, 0);
        const totalTax = filtered.reduce((s, r) => s + r.taxAmount, 0);
        const normalCount = filtered.filter(r => r.classification === '세금계산서').length;
        const correctionCount = filtered.filter(r => r.classification === '수정세금계산서').length;

        document.getElementById('sales-summary-cards').innerHTML = [
            createSummaryCard('indigo', ICONS.sales, '매출 합계금액', formatCurrency(totalAmount), `${filtered.length}건`),
            createSummaryCard('blue', ICONS.profit, '공급가액', formatCurrency(totalSupply), ''),
            createSummaryCard('amber', ICONS.tax, '세액 합계', formatCurrency(totalTax), ''),
            createSummaryCard('purple', ICONS.count, '거래 분류',
                `${normalCount}건`,
                correctionCount > 0 ? `<span class="negative">수정 ${correctionCount}건</span>` : '정상발급')
        ].join('');

        const tbody = document.getElementById('sales-tbody');
        tbody.innerHTML = filtered.map((r, idx) => `
            <tr data-type="sales" data-idx="${state.salesData.indexOf(r)}">
                <td>${r.date}</td>
                <td>${r.buyerName || '-'}</td>
                <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;">${r.itemName || '-'}</td>
                <td class="text-right amount ${r.totalAmount < 0 ? 'negative' : ''}">${r.totalAmount.toLocaleString()}</td>
                <td class="text-right amount">${r.supplyAmount.toLocaleString()}</td>
                <td class="text-right amount">${r.taxAmount.toLocaleString()}</td>
                <td><span class="tag ${r.classification === '수정세금계산서' ? 'correction' : 'normal'}">${r.classification === '수정세금계산서' ? '수정' : '일반'}</span></td>
            </tr>
        `).join('');

        document.getElementById('sales-footer').innerHTML = `
            <span>${filtered.length}건 조회됨</span>
            <span class="table-footer-total">합계: ${formatFullCurrency(totalAmount)}</span>
        `;
    }

    // ===== ExT 매출 세부내역 렌더 (재고관리 탭 하단용) =====
    function renderExtSalesList(searchTerm = '') {
        const data = getFilteredExtSalesData();
        const filtered = searchTerm
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.name && r.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.code && r.code.toLowerCase().includes(searchTerm.toLowerCase())))
            : data;

        const totalAmount = filtered.reduce((s, r) => s + r.totalAmount, 0);

        const tbody = document.getElementById('ext-sales-tbody');
        tbody.innerHTML = filtered.map((r) => `
            <tr data-type="ext-sales" data-idx="${state.extSalesData.indexOf(r)}">
                <td>${r.dateNo.split(' ')[0]}</td>
                <td>${r.buyer || '-'}</td>
                <td style="font-family:monospace;font-size:0.82rem;color:var(--text-secondary);">${r.code || '-'}</td>
                <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;">${r.name || '-'}</td>
                <td class="text-center">${r.qty.toLocaleString()}</td>
                <td class="text-right amount ${r.totalAmount < 0 ? 'negative' : ''}">${r.totalAmount.toLocaleString()}원</td>
                <td class="text-right amount">${r.supplyAmount.toLocaleString()}원</td>
                <td class="text-right amount">${r.taxAmount.toLocaleString()}원</td>
                <td><span class="tag normal">일반</span></td>
            </tr>
        `).join('');

        document.getElementById('ext-sales-footer').innerHTML = `
            <span>${filtered.length}건 조회됨</span>
            <span class="table-footer-total">합계: ${formatFullCurrency(totalAmount)}</span>
        `;
    }

    // ===== 뉴진스 매출 세부내역 렌더 =====
    function renderNujenSalesList(searchTerm = '') {
        const data = getFilteredNujenSalesData();
        const filtered = searchTerm
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.name && r.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.code && r.code.toLowerCase().includes(searchTerm.toLowerCase())))
            : data;

        const totalAmount = filtered.reduce((s, r) => s + r.totalAmount, 0);

        const tbody = document.getElementById('nujen-sales-tbody');
        tbody.innerHTML = filtered.map((r) => `
            <tr data-type="nujen-sales" data-idx="${state.nujenSalesData.indexOf(r)}">
                <td>${r.dateNo.split(' ')[0]}</td>
                <td>${r.buyer || '-'}</td>
                <td style="font-family:monospace;font-size:0.82rem;color:var(--text-secondary);">${r.code || '-'}</td>
                <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;">${r.name || '-'}</td>
                <td class="text-center">${r.qty.toLocaleString()}</td>
                <td class="text-right amount ${r.totalAmount < 0 ? 'negative' : ''}">${r.totalAmount.toLocaleString()}원</td>
                <td class="text-right amount">${r.supplyAmount.toLocaleString()}원</td>
                <td class="text-right amount">${r.taxAmount.toLocaleString()}원</td>
                <td><span class="tag normal" style="background:rgba(124,58,237,0.1);color:var(--accent-indigo);">뉴진스</span></td>
            </tr>
        `).join('');

        document.getElementById('nujen-sales-footer').innerHTML = `
            <span>${filtered.length}건 조회됨</span>
            <span class="table-footer-total">합계: ${formatFullCurrency(totalAmount)}</span>
        `;
    }

    // ===== 카드매출 세부 렌더 =====
    function renderCardSalesView() {
        const data = getFilteredData(state.cardSalesData);

        const totalAmount = data.reduce((s, r) => s + r.totalAmount, 0);
        const totalApproved = data.reduce((s, r) => s + r.approvedAmount, 0);
        const totalCancelled = data.reduce((s, r) => s + r.cancelledAmount, 0);
        const totalCount = data.reduce((s, r) => s + r.totalCount, 0);

        const cardSalesTax = Math.round(totalAmount / 11);
        const cardSalesSupply = totalAmount - cardSalesTax;

        document.getElementById('card-sales-summary-cards').innerHTML = [
            createSummaryCard('blue', ICONS.card, '카드매출 합계', formatCurrency(totalAmount), 
                `공급가액: ${formatCurrency(cardSalesSupply)} · 부가세: ${formatCurrency(cardSalesTax)} · ${data.length}일`),
            createSummaryCard('emerald', ICONS.sales, '승인 합계', formatCurrency(totalApproved),
                `${data.reduce((s, r) => s + r.approvedCount, 0)}건`),
            createSummaryCard('rose', ICONS.purchase, '취소 합계', formatCurrency(Math.abs(totalCancelled)),
                `${data.reduce((s, r) => s + r.cancelledCount, 0)}건`),
            createSummaryCard('amber', ICONS.count, '총 거래건수', `${totalCount}건`, '')
        ].join('');

        const tbody = document.getElementById('card-sales-tbody');
        tbody.innerHTML = data.map(r => `
            <tr>
                <td>${r.date}</td>
                <td class="text-right amount">${r.totalAmount.toLocaleString()}</td>
                <td class="text-center">${r.totalCount}</td>
                <td class="text-right amount positive">${r.approvedAmount.toLocaleString()}</td>
                <td class="text-center">${r.approvedCount}</td>
                <td class="text-right amount ${r.cancelledAmount < 0 ? 'negative' : ''}">${r.cancelledAmount.toLocaleString()}</td>
                <td class="text-center">${r.cancelledCount}</td>
            </tr>
        `).join('');

        document.getElementById('card-sales-footer').innerHTML = `
            <span>${data.length}건 조회됨</span>
            <span class="table-footer-total">합계: ${formatFullCurrency(totalAmount)}</span>
        `;
    }

    // ===== 매입 세부 렌더 =====
    function renderPurchasesView(searchTerm = '') {
        const data = getFilteredData(state.purchaseData);
        const filtered = searchTerm
            ? data.filter(r =>
                (r.supplierName && r.supplierName.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.itemName && r.itemName.toLowerCase().includes(searchTerm.toLowerCase())))
            : data;

        const totalAmount = filtered.reduce((s, r) => s + r.totalAmount, 0);
        const totalSupply = filtered.reduce((s, r) => s + r.supplyAmount, 0);
        const totalTax = filtered.reduce((s, r) => s + r.taxAmount, 0);
        const normalCount = filtered.filter(r => r.classification === '세금계산서').length;
        const correctionCount = filtered.filter(r => r.classification === '수정세금계산서').length;

        document.getElementById('purchases-summary-cards').innerHTML = [
            createSummaryCard('rose', ICONS.purchase, '매입 합계금액', formatCurrency(totalAmount), `${filtered.length}건`),
            createSummaryCard('blue', ICONS.profit, '공급가액', formatCurrency(totalSupply), ''),
            createSummaryCard('amber', ICONS.tax, '세액 합계', formatCurrency(totalTax), ''),
            createSummaryCard('purple', ICONS.count, '거래 분류',
                `${normalCount}건`,
                correctionCount > 0 ? `<span class="negative">수정 ${correctionCount}건</span>` : '정상발급')
        ].join('');

        const tbody = document.getElementById('purchases-tbody');
        tbody.innerHTML = filtered.map((r, idx) => `
            <tr data-type="purchases" data-idx="${state.purchaseData.indexOf(r)}">
                <td>${r.date}</td>
                <td>${r.supplierName || '-'}</td>
                <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;">${r.itemName || '-'}</td>
                <td class="text-right amount ${r.totalAmount < 0 ? 'negative' : ''}">${r.totalAmount.toLocaleString()}</td>
                <td class="text-right amount">${r.supplyAmount.toLocaleString()}</td>
                <td class="text-right amount">${r.taxAmount.toLocaleString()}</td>
                <td><span class="tag ${r.classification === '수정세금계산서' ? 'correction' : 'normal'}">${r.classification === '수정세금계산서' ? '수정' : '일반'}</span></td>
            </tr>
        `).join('');

        document.getElementById('purchases-footer').innerHTML = `
            <span>${filtered.length}건 조회됨</span>
            <span class="table-footer-total">합계: ${formatFullCurrency(totalAmount)}</span>
        `;
    }

    // ===== ExT 재고 관리 렌더 =====
    // ===== ExT 제품 분류 규칙 =====
    function classifyExtProduct(code, name) {
        const c = normalizeExtCode(code).toUpperCase();
        const n = (name || '').toLowerCase();
        
        if (c.includes('EXT1000S') || c.includes('EXT1001S') || n.includes('192reaction') || n.includes('192 rxn') || n.includes('19*2')) {
            if (c.includes('DEMO')) return 'starter_96';
            return 'starter_192';
        }
        if (c.includes('DEMO') || n.includes('starter pack [ea]') || n.includes('96x2reaction')) {
            return 'starter_96';
        }
        if (c.includes('EXT1025K') || c.includes('EXT1025K(할증)') || c.includes('EXT-1025K')) {
            return 'kit_10_25';
        }
        if (c.includes('EXT10025K') || c.includes('EXT10025K(할증)') || c.includes('EXT-10025K')) {
            return 'kit_100_25';
        }
        if (c.includes('EXT1096K') || c.includes('EXT1096K(할증)') || c.includes('EXT-1096K')) {
            return 'kit_10_96';
        }
        if (c.includes('EXT10096K') || c.includes('EXT10096K(할증)') || c.includes('EXT-10096K') || n.includes('100 μl kit')) {
            return 'kit_100_96';
        }
        if (c.includes('EXT50T') || n.includes('tube')) {
            return 'tube';
        }
        if (c.includes('DEMO_VERSION')) {
            return 'starter_96';
        }
        
        // fallback by name
        if (n.includes('192')) return 'starter_192';
        if (n.includes('96') && n.includes('starter')) return 'starter_96';
        if (n.includes('10 ') && n.includes('25')) return 'kit_10_25';
        if (n.includes('100 ') && n.includes('25')) return 'kit_100_25';
        if (n.includes('10 ') && n.includes('96')) return 'kit_10_96';
        if (n.includes('100 ') && n.includes('96')) return 'kit_100_96';
        if (n.includes('tube')) return 'tube';

        return null;
    }

    // ===== 금액 및 수량의 한국어 단위 포맷 =====
    function formatKoreanUnit(val) {
        if (Math.abs(val) >= 100000000) {
            return (val / 100000000).toFixed(1).replace('.0', '') + '억';
        }
        if (Math.abs(val) >= 10000) {
            return (val / 10000).toFixed(1).replace('.0', '') + '만';
        }
        return val.toLocaleString() + '원';
    }

    // ===== 결산 보고서 영업 이익 트렌드 막대 그래프 그리기 =====
    function updateReportTrendChart(canvasId, trendData) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        if (state.charts[canvasId]) {
            state.charts[canvasId].destroy();
        }

        const dCtx = ctx.getContext('2d');
        let gradProfit = dCtx.createLinearGradient(0, 0, 0, 200);
        gradProfit.addColorStop(0, 'rgba(124, 58, 237, 0.85)'); // Indigo/Purple
        gradProfit.addColorStop(1, 'rgba(139, 92, 246, 0.35)');

        // 시계열 흐름(오름차순)으로 보여주기 위해 key를 기준으로 오름차순 정렬
        const chartData = [...trendData].sort((a, b) => {
            if (a.key && b.key) return a.key.localeCompare(b.key);
            return 0;
        });

        const topLabelsPlugin = {
            id: 'topLabels',
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                ctx.save();
                ctx.font = 'bold 11px sans-serif';
                ctx.fillStyle = '#6d28d9';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                
                chart.data.datasets.forEach((dataset, i) => {
                    chart.getDatasetMeta(i).data.forEach((bar, index) => {
                        const value = dataset.data[index];
                        const formatted = formatKoreanUnit(value);
                        ctx.fillText(formatted, bar.x, bar.y - 6);
                    });
                });
                ctx.restore();
            }
        };

        state.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.map(d => d.label),
                datasets: [{
                    data: chartData.map(d => d.profit),
                    backgroundColor: gradProfit,
                    borderColor: '#7c3aed',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    borderSkipped: false,
                    barThickness: 45
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        titleFont: { size: 12, weight: 'bold' },
                        bodyFont: { size: 11 },
                        padding: 10,
                        cornerRadius: 6,
                        callbacks: {
                            label: function(context) {
                                return ' 영업이익: ' + context.raw.toLocaleString() + '원';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#6b7280',
                            font: {
                                size: 11,
                                weight: '500'
                            }
                        }
                    },
                    y: {
                        display: false,
                        grace: '15%',
                        grid: {
                            display: false
                        }
                    }
                }
            },
            plugins: [topLabelsPlugin]
        });
    }

    // ===== 월별 판매 추이 선 그래프 그리기 =====
    function updateSalesTrendChart(canvasId, trendData) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        if (state.charts[canvasId]) {
            state.charts[canvasId].destroy();
        }

        const dCtx = ctx.getContext('2d');
        let gradSales = dCtx.createLinearGradient(0, 0, 0, 200);
        gradSales.addColorStop(0, 'rgba(34, 197, 94, 0.4)'); // Green (emerald-500)
        gradSales.addColorStop(1, 'rgba(34, 197, 94, 0.05)');

        // 시계열 흐름(오름차순)으로 보여주기 위해 key를 기준으로 오름차순 정렬
        const chartData = [...trendData].sort((a, b) => {
            if (a.key && b.key) return a.key.localeCompare(b.key);
            return 0;
        });

        const topLabelsPluginSales = {
            id: 'topLabelsSales',
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                ctx.save();
                ctx.font = 'bold 11px sans-serif';
                ctx.fillStyle = '#16a34a'; // green-600
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                
                chart.data.datasets.forEach((dataset, i) => {
                    chart.getDatasetMeta(i).data.forEach((point, index) => {
                        const value = dataset.data[index];
                        const formatted = formatKoreanUnit(value);
                        ctx.fillText(formatted, point.x, point.y - 8);
                    });
                });
                ctx.restore();
            }
        };

        state.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartData.map(d => d.label),
                datasets: [{
                    label: '판매 매출액',
                    data: chartData.map(d => d.sales),
                    borderColor: '#22c55e', // green-500
                    backgroundColor: gradSales,
                    borderWidth: 2.5,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#16a34a', // green-600
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        titleFont: { size: 12, weight: 'bold' },
                        bodyFont: { size: 11 },
                        padding: 10,
                        cornerRadius: 6,
                        callbacks: {
                            label: function(context) {
                                return ' 매출액: ' + context.raw.toLocaleString() + '원';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: '#6b7280', font: { size: 11, weight: '500' } }
                    },
                    y: {
                        display: false,
                        grace: '15%',
                        beginAtZero: true,
                        grid: { display: false }
                    }
                }
            },
            plugins: [topLabelsPluginSales]
        });
    }

    // ===== 품목별 판매율 비교 가로 막대 그래프 그리기 =====
    function updateSalesRateChart(canvasId, categories, soldCounts) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        if (state.charts[canvasId]) {
            state.charts[canvasId].destroy();
        }

        const data = categories.map(c => {
            const soldQty = soldCounts[c.id] || 0;
            const initQty = c.initQty || 0;
            const rate = initQty !== 0 ? parseFloat(((soldQty / initQty) * 100).toFixed(1)) : 0.0;
            return {
                name: c.name,
                code: c.code,
                rate: rate
            };
        });

        // 0% 판매율 품목은 하단으로 배치하고, 판매율이 있는 품목은 내림차순 정렬
        data.sort((a, b) => {
            if (a.rate === 0 && b.rate > 0) return 1;
            if (a.rate > 0 && b.rate === 0) return -1;
            return b.rate - a.rate;
        });

        // 전체 판매율을 계산하여 최상단에 배치
        const totalInitQty = categories.reduce((s, c) => s + c.initQty, 0);
        const totalSoldQty = categories.reduce((s, c) => s + (soldCounts[c.id] || 0), 0);
        const overallRate = totalInitQty !== 0 ? parseFloat(((totalSoldQty / totalInitQty) * 100).toFixed(1)) : 0.0;
        
        data.unshift({
            name: '전체 품목 평균 판매율',
            code: '전체 평균 판매율',
            rate: overallRate,
            isTotal: true
        });

        const dCtx = ctx.getContext('2d');
        let grad = dCtx.createLinearGradient(0, 0, 400, 0);
        grad.addColorStop(0, 'rgba(99, 102, 241, 0.25)'); // Indigo light
        grad.addColorStop(1, 'rgba(99, 102, 241, 0.85)'); // Indigo dark

        const topLabelsPlugin = {
            id: 'topLabelsHorizontal',
            beforeTooltipDraw(chart, args) {
                const tooltip = args.tooltip;
                if (tooltip && tooltip.active && tooltip.dataPoints && tooltip.dataPoints.length) {
                    const activeEl = tooltip.dataPoints[0];
                    const meta = chart.getDatasetMeta(activeEl.datasetIndex);
                    const element = meta.data[activeEl.dataIndex];
                    if (element) {
                        tooltip.x = element.x;
                        tooltip.y = element.y;
                        tooltip.caretX = element.x;
                        tooltip.caretY = element.y;
                    }
                }
            },
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                ctx.save();
                
                chart.data.datasets.forEach((dataset, i) => {
                    chart.getDatasetMeta(i).data.forEach((bar, index) => {
                        const value = dataset.data[index];
                        const item = data[index];
                        
                        // x축 스케일 픽셀값 계산 (막대 바 끝단 좌표)
                        const xPos = chart.scales.x.getPixelForValue(value);
                        const yPos = bar.y;
                        
                        ctx.fillStyle = item && item.isTotal ? '#10b981' : '#4f46e5';
                        ctx.font = 'bold 18px sans-serif'; // 글씨 크기를 2배 확대 (18px)
                        ctx.textAlign = 'left';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(value.toFixed(1) + '%', xPos + 8, yPos);
                    });
                });
                ctx.restore();
            }
        };

        state.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.isTotal ? `${d.code}` : `${d.code} (${d.name.length > 25 ? d.name.substring(0, 25) + '...' : d.name})`),
                datasets: [{
                    data: data.map(d => d.rate),
                    backgroundColor: data.map(d => d.isTotal ? 'rgba(16, 185, 129, 0.85)' : grad),
                    borderColor: data.map(d => d.isTotal ? '#10b981' : '#6366f1'),
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false,
                    barThickness: 14,
                    minBarLength: 5
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        top: 10,
                        bottom: 10,
                        right: 120
                    }
                },
                onClick: (event, elements, chart) => {
                    const scale = chart.scales.y;
                    if (scale && chart.chartArea) {
                        const x = event.x;
                        const y = event.y;
                        
                        // 클릭 좌표가 차트 영역(y축 라벨부터 우측 끝까지) 가로/세로 범위 내인 경우 해당 로우 데이터 처리
                        if (x >= 0 && x <= chart.chartArea.right && y >= chart.chartArea.top && y <= chart.chartArea.bottom) {
                            const index = scale.getValueForPixel(y);
                            const roundedIndex = Math.round(index);
                            if (roundedIndex >= 0 && roundedIndex < data.length) {
                                const item = data[roundedIndex];
                                showLargeLabelPopup(item.code, item.name, item.rate);
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        position: 'average',
                        xAlign: 'left',
                        yAlign: 'center',
                        backgroundColor: 'rgba(59, 130, 246, 0.95)',
                        titleFont: { size: 11, weight: 'bold' },
                        bodyFont: { size: 11 },
                        padding: 8,
                        cornerRadius: 6,
                        callbacks: {
                            label: function(context) {
                                return ' 판매율: ' + context.raw.toFixed(1) + '%';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        min: 0,
                        max: 100,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            color: '#6b7280',
                            font: { size: 10 },
                            callback: function(value) {
                                return value.toFixed(1) + '%';
                            }
                        }
                    },
                    y: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#1e1b16',
                            font: { size: 10, weight: '500' }
                        }
                    }
                }
            },
            plugins: [topLabelsPlugin]
        });
    }

    // ===== ExT 결산 트랜드 데이터 수집 =====
    function getExtTrendData() {
        const periods = new Set();
        state.extSalesData.forEach(r => {
            if (!r.dateNo) return;
            const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
            if (m) {
                const year = m[1];
                const month = m[2];
                if (state.currentPeriod !== 'quarterly') {
                    periods.add(`${year}-${month}`);
                } else {
                    const q = Math.ceil(parseInt(month, 10) / 3);
                    periods.add(`${year}-Q${q}`);
                }
            }
        });

        const sortedPeriods = Array.from(periods).sort();

        const trend = sortedPeriods.map(pStr => {
            let filteredSales = [];
            let label = '';
            let fullLabel = '';
            
            if (state.currentPeriod !== 'quarterly') {
                const [year, month] = pStr.split('-');
                filteredSales = state.extSalesData.filter(r => {
                    const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
                    return m && m[1] === year && m[2] === month;
                });
                label = `${year.substring(2)}년 ${parseInt(month, 10)}월`;
                fullLabel = `${year}년 ${parseInt(month, 10)}월`;
            } else {
                const [year, qNum] = pStr.split('-Q');
                const q = parseInt(qNum, 10);
                filteredSales = state.extSalesData.filter(r => {
                    const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
                    if (!m) return false;
                    const rQ = Math.ceil(parseInt(m[2], 10) / 3);
                    return m[1] === year && rQ === q;
                });
                label = `${year.substring(2)}년 ${qNum}분기`;
                fullLabel = `${year}년 ${qNum}분기`;
            }

            const totalSales = filteredSales.reduce((s, r) => s + r.totalAmount, 0);
            const totalCost = filteredSales.reduce((s, r) => {
                if (r.buyer === '주식회사 다윈바이오텍' && r.totalAmount === 42515000) {
                    return s + 30800000; // (850만*3 + 125만*2) * 1.1 = 3,080만원
                }
                const catId = classifyExtProduct(r.code, r.name);
                const cat = EXT_CATEGORIES.find(c => c.id === catId);
                const cost = cat ? cat.unitPrice * 1.1 : 0;
                return s + (r.qty * cost);
            }, 0);

            return {
                label,
                fullLabel,
                sales: totalSales,
                cost: totalCost,
                profit: totalSales - totalCost,
                margin: totalSales !== 0 ? (((totalSales - totalCost) / totalSales) * 100).toFixed(1) : '0.0',
                key: pStr
            };
        });

        return trend.filter(d => d.sales !== 0 || d.cost !== 0).reverse();
    }

    // ===== NuGen 결산 트랜드 데이터 수집 =====
    function getNujenTrendData() {
        const periods = new Set();
        state.nujenSalesData.forEach(r => {
            if (!r.dateNo) return;
            const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
            if (m) {
                const year = m[1];
                const month = m[2];
                if (state.currentPeriod !== 'quarterly') {
                    periods.add(`${year}-${month}`);
                } else {
                    const q = Math.ceil(parseInt(month, 10) / 3);
                    periods.add(`${year}-Q${q}`);
                }
            }
        });

        const sortedPeriods = Array.from(periods).sort();

        const trend = sortedPeriods.map(pStr => {
            let filteredSales = [];
            let label = '';
            let fullLabel = '';
            
            if (state.currentPeriod !== 'quarterly') {
                const [year, month] = pStr.split('-');
                filteredSales = state.nujenSalesData.filter(r => {
                    const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
                    return m && m[1] === year && m[2] === month;
                });
                label = `${year.substring(2)}년 ${parseInt(month, 10)}월`;
                fullLabel = `${year}년 ${parseInt(month, 10)}월`;
            } else {
                const [year, qNum] = pStr.split('-Q');
                const q = parseInt(qNum, 10);
                filteredSales = state.nujenSalesData.filter(r => {
                    const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
                    if (!m) return false;
                    const rQ = Math.ceil(parseInt(m[2], 10) / 3);
                    return m[1] === year && rQ === q;
                });
                label = `${year.substring(2)}년 ${qNum}분기`;
                fullLabel = `${year}년 ${qNum}분기`;
            }

            const totalSales = filteredSales.reduce((s, r) => s + r.totalAmount, 0);
            const totalCost = filteredSales.reduce((s, r) => {
                if (r.buyer === '(주)베르티스' && r.totalAmount === 836000 && r.qty === 4) {
                    return s + 550000; // (12,500 * 10 * 4) * 1.1 = 550,000원
                }
                const catId = classifyNujenProduct(r.code, r.name);
                const cat = NUJEN_CATEGORIES.find(c => c.id === catId);
                const cost = cat ? cat.unitPrice * 1.1 : 0;
                return s + (r.qty * cost);
            }, 0);

            return {
                label,
                fullLabel,
                sales: totalSales,
                cost: totalCost,
                profit: totalSales - totalCost,
                margin: totalSales !== 0 ? (((totalSales - totalCost) / totalSales) * 100).toFixed(1) : '0.0',
                key: pStr
            };
        });

        return trend.filter(d => d.sales !== 0 || d.cost !== 0).reverse();
    }

    function renderInventoryView() {
        const categories = [
            { id: 'starter_192', code: 'EXT1000S', name: 'ExT Starter Pack (192 rxn)', spec: '192 reactions [set]', initQty: 0, initAmount: 0, unitPrice: 8500000 },
            { id: 'starter_96', code: 'EXT1000S(Demo)', name: 'ExT Starter Pack (96 rxn)', spec: '96 reactions [set]', initQty: 0, initAmount: 0, unitPrice: 7225000 },
            { id: 'kit_10_25', code: 'EXT1025K', name: 'ExT 10 ul Kit (25 rxn)', spec: '25 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 420000 },
            { id: 'kit_100_25', code: 'EXT10025K', name: 'ExT 100 ul Kit (25 rxn)', spec: '25 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 420000 },
            { id: 'kit_10_96', code: 'EXT1096K', name: 'ExT 10 ul Kit (96 rxn)', spec: '96 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 1250000 },
            { id: 'kit_100_96', code: 'EXT10096K', name: 'ExT 100 ul Kit (96 rxn)', spec: '96 x 2 reactions [kit]', initQty: 0, initAmount: 0, unitPrice: 1250000 },
            { id: 'tube', code: 'EXT50T', name: 'ExTransfection Tube', spec: 'EXT50T', initQty: 0, initAmount: 0, unitPrice: 280000 }
        ];

        // 1. 기초 매입(구매현황) 데이터 실시간 집계 (부가세 포함)
        state.extPurchaseData.forEach(p => {
            const catId = classifyExtProduct(p.code, p.name);
            const cat = categories.find(c => c.id === catId);
            if (cat) {
                cat.initQty += p.qty;
                cat.initAmount += p.totalAmount;
            }
        });

        // 2. 당기 매출 및 판매량 집계 (부가세 포함)
        const soldCounts = {};
        const soldAmounts = {};
        const accumulatedSoldCounts = {};
        categories.forEach(c => {
            soldCounts[c.id] = 0;
            soldAmounts[c.id] = 0;
            accumulatedSoldCounts[c.id] = 0;
        });

        getFilteredExtSalesData().forEach(s => {
            const catId = classifyExtProduct(s.code, s.name);
            if (catId) {
                soldCounts[catId] += s.qty;
                soldAmounts[catId] += s.totalAmount;
            }
        });

        // 2-1. 누적 매출 집계 (기말 재고 차감용)
        getAccumulatedExtSalesData().forEach(s => {
            const catId = classifyExtProduct(s.code, s.name);
            if (catId) {
                accumulatedSoldCounts[catId] += s.qty;
            }
        });

        const totalInitQty = categories.reduce((s, c) => s + c.initQty, 0);
        const totalInitAmount = categories.reduce((s, c) => s + c.initAmount, 0);
        const totalSoldQty = Object.values(soldCounts).reduce((s, v) => s + v, 0);
        const totalSoldAmount = Object.values(soldAmounts).reduce((s, v) => s + v, 0);
        
        // 기말 재고 수량 = 기초 입고 수량 - 누적 매출 수량
        const totalAccumulatedSoldQty = Object.values(accumulatedSoldCounts).reduce((s, v) => s + v, 0);
        const totalStockQty = Math.max(totalInitQty - totalAccumulatedSoldQty, 0);
        
        // 기말 재고 금액
        const totalStockAmount = categories.reduce((s, c) => {
            const accSold = accumulatedSoldCounts[c.id] || 0;
            const stock = Math.max(c.initQty - accSold, 0);
            return s + (stock * c.unitPrice * 1.1);
        }, 0);

        const initTax = Math.round(totalInitAmount / 11);
        const initSupply = totalInitAmount - initTax;
        const soldTax = Math.round(totalSoldAmount / 11);
        const soldSupply = totalSoldAmount - soldTax;
        const stockTax = Math.round(totalStockAmount / 11);
        const stockSupply = totalStockAmount - stockTax;

        const extSalesRate = totalInitQty !== 0 ? ((totalSoldQty / totalInitQty) * 100).toFixed(1) : '0.0';

        // 상단 재고 현황 카드 렌더
        document.getElementById('inventory-summary-cards').innerHTML = [
            createSummaryCard('indigo', ICONS.purchase, '기초 입고 현황', formatCurrency(totalInitAmount), `공급가액: ${formatCurrency(initSupply)} · 세액: ${formatCurrency(initTax)} · 수량: ${totalInitQty}개`),
            createSummaryCard('blue', ICONS.sales, '당기 매출 현황', formatCurrency(totalSoldAmount), `공급가액: ${formatCurrency(soldSupply)} · 세액: ${formatCurrency(soldTax)} · 수량: ${totalSoldQty}개 (판매율: ${extSalesRate}%)`),
            createSummaryCard('emerald', ICONS.profit, '현재 재고 현황', formatCurrency(totalStockAmount), `공급가액: ${formatCurrency(stockSupply)} · 세액: ${formatCurrency(stockTax)} · 수량: ${totalStockQty}개`)
        ].join('');

        // 3. ExT 결산 보고서 동적 집계 (트랜드 뷰)
        const reportTbody = document.getElementById('ext-report-tbody');
        const trendData = getExtTrendData();

        const totalSales = trendData.reduce((s, d) => s + d.sales, 0);
        const totalCost = trendData.reduce((s, d) => s + d.cost, 0);
        const totalProfit = totalSales - totalCost;
        const totalMargin = totalSales !== 0 ? ((totalProfit / totalSales) * 100).toFixed(1) : '0.0';
        const totalProfitCls = totalProfit >= 0 ? 'profit-positive' : 'profit-negative';
        const totalRatioCls = parseFloat(totalMargin) >= 0 ? 'ratio-positive' : 'ratio-negative';

        let extRows = trendData.map(d => `
            <tr>
                <td style="font-weight: 700;">${d.fullLabel}</td>
                <td class="text-right">${d.sales.toLocaleString()}원</td>
                <td class="text-right">${d.cost.toLocaleString()}원</td>
                <td class="text-right" style="color: var(--accent-indigo); font-weight: 700;">${d.profit.toLocaleString()}원</td>
                <td class="text-right" style="color: var(--accent-indigo); font-weight: 700;">${d.margin}%</td>
            </tr>
        `).join('');

        extRows += `
            <tr class="total-row">
                <td>전체 합계</td>
                <td class="text-right">${totalSales.toLocaleString()}원</td>
                <td class="text-right">${totalCost.toLocaleString()}원</td>
                <td class="text-right ${totalProfitCls}">${totalProfit.toLocaleString()}원</td>
                <td class="text-right ${totalRatioCls}">${totalMargin}%</td>
            </tr>
        `;

        reportTbody.innerHTML = extRows;

        // 차트 헤더 정보 동적 조절 (ExT)
        const extChartHeader = document.getElementById('ext-report-header-text');
        if (extChartHeader) {
            extChartHeader.innerHTML = `2026년 ${state.currentPeriod === 'quarterly' ? '분기별' : '월별'} 현황입니다.`;
        }

        // 차트 업데이트
        updateSalesTrendChart('ext-sales-trend-chart', trendData);
        updateReportTrendChart('ext-report-chart', trendData);

        // 4. ExT 제품 재고 및 금액 현황 테이블 렌더
        const tbody = document.getElementById('inventory-tbody');
        tbody.innerHTML = categories.map(c => {
            const soldQty = soldCounts[c.id] || 0;
            const soldAmt = soldAmounts[c.id] || 0;
            const accSoldQty = accumulatedSoldCounts[c.id] || 0;
            const stockQty = Math.max(c.initQty - accSoldQty, 0);
            const stockAmt = stockQty * c.unitPrice * 1.1;
            
            let statusHTML = '';
            if (stockQty <= 0) {
                statusHTML = '<span class="tag correction">품절</span>';
            } else if (stockQty <= 5) {
                statusHTML = '<span class="tag correction" style="background:rgba(245,158,11,0.1);color:var(--accent-amber);">재고 부족</span>';
            } else {
                statusHTML = '<span class="tag normal" style="background:rgba(16,185,129,0.1);color:var(--accent-emerald);">보유중</span>';
            }

            return `
                <tr>
                    <td style="font-weight:700;">${c.name}</td>
                    <td style="font-family:monospace;font-size:0.82rem;color:var(--text-secondary);">${c.code}</td>
                    <td style="font-size:0.82rem;color:var(--text-secondary);">${c.spec}</td>
                    <td class="text-center" style="font-weight:600;">${c.initQty}개</td>
                    <td class="text-right" style="font-feature-settings:'tnum';font-variant-numeric:tabular-nums;">${c.initAmount.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:600;color:var(--accent-indigo);">${soldQty}개<br><span style="font-size:0.75rem;color:var(--text-tertiary);">(${c.initQty !== 0 ? ((soldQty / c.initQty) * 100).toFixed(1) : '0.0'}%)</span></td>
                    <td class="text-right" style="font-feature-settings:'tnum';font-variant-numeric:tabular-nums;color:var(--accent-indigo);">${soldAmt.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:700;color:${stockQty <= 5 ? 'var(--accent-rose)' : 'var(--text-primary)'}">${stockQty}개</td>
                    <td class="text-right" style="font-feature-settings:'tnum';font-variant-numeric:tabular-nums;font-weight:600;">${stockAmt.toLocaleString()}원</td>
                    <td class="text-center">${statusHTML}</td>
                </tr>
            `;
        }).join('');

        renderExtSalesList();
    }

    function renderNujenView() {
        const categories = [
            { id: 'ngs_sep_10', code: 'NGS-SEP-10', name: 'NuGen Serological pipette, Stretching, 10ml', spec: '200 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 30000 },
            { id: 'ngs_sep_100', code: 'NGS-SEP-100', name: 'NuGen Serological pipette, Welding, 100ml', spec: '40 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 59500 },
            { id: 'ngs_sep_50', code: 'NGS-SEP-50', name: 'NuGen Serological pipette, Welding, 50ml', spec: '75 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 49000 },
            { id: 'ngs_sep_25', code: 'NGS-SEP-25', name: 'NuGen Serological pipette, Welding, 25ml', spec: '100 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 28000 },
            { id: 'ngs_sep_5', code: 'NGS-SEP-5', name: 'NuGen Serological pipette, Stretching, 5ml', spec: '200 PCS/BOX, 6 BOXES/CASE', initQty: 0, initAmount: 0, unitPrice: 30000 },
            { id: 'ng_stag_1250_rts_er', code: 'NG-STAG-1250-RTS-ER', name: 'NuGen AG Tip, Empty rack, 1250ul', spec: '10 racks/Pack, 5 Packs/Case', initQty: 0, initAmount: 0, unitPrice: 2500 },
            { id: 'ng_stag_200_trs_er', code: 'NG-STAG-200-TRS-ER', name: 'NuGen AG Tip, Empty rack, 200ul', spec: '10 racks/Pack, 5 Packs/Case', initQty: 0, initAmount: 0, unitPrice: 2000 },
            { id: 'ng_stag_10_rts_er', code: 'NG-STAG-10-RTS-ER', name: 'NuGen AG Tip, Empty rack, 10ul', spec: '10 racks/Pack, 5 Packs/Case', initQty: 0, initAmount: 0, unitPrice: 2000 },
            { id: 'ng_stag_1250_rs', code: 'NG-STAG-1250-RS', name: 'NuGen AG Tip, 1250ul, Nature, Racked', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 3200 },
            { id: 'ng_stag_200_rs', code: 'NG-STAG-200-RS', name: 'NuGen AG Tip, 200ul, Yellow, Racked', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 2800 },
            { id: 'ng_stag_10l_rs', code: 'NG-STAG-10L-RS', name: 'NuGen AG Tip, 10ul, Extra Long, Nature', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 2800 },
            { id: 'ng_stag_10_rs', code: 'NG-STAG-10-RS', name: 'NuGen AG Tip, 10ul, Nature, Racked', spec: '96 Tips/rack, 10 racks/Pack, 5 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 2800 },
            { id: 'ng_stag_1250_rts', code: 'NG-STAG-1250-RTS', name: 'NuGen AG Refill Tip, 1250ul, Nature', spec: '480 Tips/Pack, 10 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 12500 },
            { id: 'ng_stag_200_rts', code: 'NG-STAG-200-RTS', name: 'NuGen AG Refill Tip, 200ul, Yellow', spec: '960 Tips/Pack, 10 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 16000 },
            { id: 'ng_stag_10_rts', code: 'NG-STAG-10-RTS', name: 'NuGen AG Refill Tip, 10ul, Nature', spec: '960 Tips/Pack, 10 Packs/Carton', initQty: 0, initAmount: 0, unitPrice: 16000 },
            { id: 'ng_ct_3050_s', code: 'NG-CT-3050-S', name: 'NuGen 50ml Centrifuge Tube, Sterile', spec: '25 PCS/Bag, 500PCS/Box', initQty: 0, initAmount: 0, unitPrice: 60000 },
            { id: 'ng_ct_3015_s', code: 'NG-CT-3015-S', name: 'NuGen 15ml Centrifuge Tube, Sterile', spec: '25 PCS/Bag, 500PCS/Box', initQty: 0, initAmount: 0, unitPrice: 44800 }
        ];

        // 1. 기초 매입 데이터 실시간 집계 (부가세 포함)
        state.nujenPurchaseData.forEach(p => {
            const catId = classifyNujenProduct(p.code, p.name);
            const cat = categories.find(c => c.id === catId);
            if (cat) {
                cat.initQty += p.qty;
                cat.initAmount += p.totalAmount;
            }
        });

        // 2. 당기 매출 및 판매량 집계 (부가세 포함)
        const soldCounts = {};
        const soldAmounts = {};
        const accumulatedSoldCounts = {};
        categories.forEach(c => {
            soldCounts[c.id] = 0;
            soldAmounts[c.id] = 0;
            accumulatedSoldCounts[c.id] = 0;
        });

        getFilteredNujenSalesData().forEach(s => {
            const catId = classifyNujenProduct(s.code, s.name);
            if (catId) {
                soldCounts[catId] += s.qty;
                soldAmounts[catId] += s.totalAmount;
            }
        });

        // 2-1. 누적 매출 집계 (기말 재고 차감용)
        getAccumulatedNujenSalesData().forEach(s => {
            const catId = classifyNujenProduct(s.code, s.name);
            if (catId) {
                accumulatedSoldCounts[catId] += s.qty;
            }
        });

        const totalInitQty = categories.reduce((s, c) => s + c.initQty, 0);
        const totalInitAmount = categories.reduce((s, c) => s + c.initAmount, 0);
        const totalSoldQty = Object.values(soldCounts).reduce((s, v) => s + v, 0);
        const totalSoldAmount = Object.values(soldAmounts).reduce((s, v) => s + v, 0);
        
        // 기말 재고 수량
        const totalAccumulatedSoldQty = Object.values(accumulatedSoldCounts).reduce((s, v) => s + v, 0);
        const totalStockQty = Math.max(totalInitQty - totalAccumulatedSoldQty, 0);
        
        // 기말 재고 금액 (원가)
        const totalStockAmount = categories.reduce((s, c) => {
            const accSold = accumulatedSoldCounts[c.id] || 0;
            const stock = Math.max(c.initQty - accSold, 0);
            return s + (stock * c.unitPrice * 1.1);
        }, 0);

        const initTax = Math.round(totalInitAmount / 11);
        const initSupply = totalInitAmount - initTax;
        const soldTax = Math.round(totalSoldAmount / 11);
        const soldSupply = totalSoldAmount - soldTax;
        const stockTax = Math.round(totalStockAmount / 11);
        const stockSupply = totalStockAmount - stockTax;

        const nujenSalesRate = totalInitQty !== 0 ? ((totalSoldQty / totalInitQty) * 100).toFixed(1) : '0.0';

        // 상단 재고 현황 카드 렌더
        document.getElementById('nujen-summary-cards').innerHTML = [
            createSummaryCard('indigo', ICONS.purchase, '기초 입고 현황', formatCurrency(totalInitAmount), `공급가액: ${formatCurrency(initSupply)} · 세액: ${formatCurrency(initTax)} · 수량: ${totalInitQty}개`),
            createSummaryCard('blue', ICONS.sales, '당기 매출 현황', formatCurrency(totalSoldAmount), `공급가액: ${formatCurrency(soldSupply)} · 세액: ${formatCurrency(soldTax)} · 수량: ${totalSoldQty}개 (판매율: ${nujenSalesRate}%)`),
            createSummaryCard('emerald', ICONS.profit, '현재 재고 현황', formatCurrency(totalStockAmount), `공급가액: ${formatCurrency(stockSupply)} · 세액: ${formatCurrency(stockTax)} · 수량: ${totalStockQty}개`)
        ].join('');

        // 3. NuGen 결산 보고서 동적 집계 (트랜드 뷰)
        const reportTbody = document.getElementById('nujen-report-tbody');
        const trendData = getNujenTrendData();

        const totalSales = trendData.reduce((s, d) => s + d.sales, 0);
        const totalCost = trendData.reduce((s, d) => s + d.cost, 0);
        const totalProfit = totalSales - totalCost;
        const totalMargin = totalSales !== 0 ? ((totalProfit / totalSales) * 100).toFixed(1) : '0.0';
        const totalProfitCls = totalProfit >= 0 ? 'profit-positive' : 'profit-negative';
        const totalRatioCls = parseFloat(totalMargin) >= 0 ? 'ratio-positive' : 'ratio-negative';

        let nujenRows = trendData.map(d => `
            <tr>
                <td style="font-weight: 700;">${d.fullLabel}</td>
                <td class="text-right">${d.sales.toLocaleString()}원</td>
                <td class="text-right">${d.cost.toLocaleString()}원</td>
                <td class="text-right" style="color: var(--accent-indigo); font-weight: 700;">${d.profit.toLocaleString()}원</td>
                <td class="text-right" style="color: var(--accent-indigo); font-weight: 700;">${d.margin}%</td>
            </tr>
        `).join('');

        nujenRows += `
            <tr class="total-row">
                <td>전체 합계</td>
                <td class="text-right">${totalSales.toLocaleString()}원</td>
                <td class="text-right">${totalCost.toLocaleString()}원</td>
                <td class="text-right ${totalProfitCls}">${totalProfit.toLocaleString()}원</td>
                <td class="text-right ${totalRatioCls}">${totalMargin}%</td>
            </tr>
        `;

        reportTbody.innerHTML = nujenRows;

        // 차트 헤더 정보 동적 조절 (NuGen)
        const nujenChartHeader = document.getElementById('nujen-report-header-text');
        if (nujenChartHeader) {
            nujenChartHeader.innerHTML = `2026년 ${state.currentPeriod === 'quarterly' ? '분기별' : '월별'} 현황입니다.`;
        }

        // 차트 업데이트
        updateSalesTrendChart('nujen-sales-trend-chart', trendData);
        updateReportTrendChart('nujen-report-chart', trendData);

        // 4. NuGen 제품 재고 및 금액 현황 테이블 렌더
        const tbody = document.getElementById('nujen-tbody');
        tbody.innerHTML = categories.map(c => {
            const soldQty = soldCounts[c.id] || 0;
            const soldAmt = soldAmounts[c.id] || 0;
            const accSoldQty = accumulatedSoldCounts[c.id] || 0;
            const stockQty = Math.max(c.initQty - accSoldQty, 0);
            const stockAmt = stockQty * c.unitPrice * 1.1;
            
            let statusHTML = '';
            if (stockQty <= 0) {
                statusHTML = '<span class="tag correction">품절</span>';
            } else if (stockQty <= 5) {
                statusHTML = '<span class="tag correction" style="background:rgba(245,158,11,0.1);color:var(--accent-amber);">재고 부족</span>';
            } else {
                statusHTML = '<span class="tag normal" style="background:rgba(16,185,129,0.1);color:var(--accent-emerald);">보유중</span>';
            }

            return `
                <tr>
                    <td style="font-weight:700;">${c.name}</td>
                    <td style="font-family:monospace;font-size:0.82rem;color:var(--text-secondary);">${c.code}</td>
                    <td style="font-size:0.82rem;color:var(--text-secondary);">${c.spec}</td>
                    <td class="text-center" style="font-weight:600;">${c.initQty}개</td>
                    <td class="text-right" style="font-feature-settings:'tnum';font-variant-numeric:tabular-nums;">${c.initAmount.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:600;color:var(--accent-indigo);">${soldQty}개<br><span style="font-size:0.75rem;color:var(--text-tertiary);">(${c.initQty !== 0 ? ((soldQty / c.initQty) * 100).toFixed(1) : '0.0'}%)</span></td>
                    <td class="text-right" style="font-feature-settings:'tnum';font-variant-numeric:tabular-nums;color:var(--accent-indigo);">${soldAmt.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:700;color:${stockQty <= 5 ? 'var(--accent-rose)' : 'var(--text-primary)'}">${stockQty}개</td>
                    <td class="text-right" style="font-feature-settings:'tnum';font-variant-numeric:tabular-nums;font-weight:600;">${stockAmt.toLocaleString()}원</td>
                    <td class="text-center">${statusHTML}</td>
                </tr>
            `;
        }).join('');

        renderNujenSalesList();
    }

    // ===== EXT 재고관리 뷰 렌더 =====
    function getFilteredExtInvSalesData() {
        const data = state.extInvSalesData;
        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) return data;
        return data.filter(r => {
            if (!r.dateNo) return false;
            const m = r.dateNo.match(/^(\d{4})[/-](\d{2})/);
            if (!m) return false;
            const year = m[1];
            const month = parseInt(m[2], 10);
            if (state.currentPeriod === 'yearly') {
                return year === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'monthly') {
                return `${year}-${m[2]}` === state.selectedSubPeriod;
            } else if (state.currentPeriod === 'quarterly') {
                const q = Math.ceil(month / 3);
                return `${year}-Q${q}` === state.selectedSubPeriod;
            }
            return true;
        });
    }

    function normalizeExtInvCode(code) {
        if (!code) return '';
        let c = code.replace(/[\s\r\n]+/g, '').toUpperCase();
        // 보상판매 장비는 단가(400만원)가 달라 별도 품목으로 유지
        if (c === 'EXT1000S(보상)' || c === 'EXT-1000S(보상)') return 'EXT1000S(보상)';
        // Remove suffixes like (할증), (지역) to normalize
        c = c.replace(/\(할증\)/g, '').replace(/\(지역\)/g, '');
        // Normalize dashes: EXT-10096K → EXT10096K
        c = c.replace(/^EXT-/, 'EXT');
        if (c === 'EXT1001S' || c === 'EXT1000S') return 'EXT1000S';
        if (c === 'DEMO_VERSION' || c === 'DEMOVERSION' || c === 'EXT1000S(DEMO)') return 'EXT1000S(Demo)';
        return c;
    }

    function classifyExtPurchaseGroup(row) {
        const spec = (row && row.spec ? String(row.spec) : '').trim();
        const dateNo = (row && row.dateNo ? String(row.dateNo) : '').trim();
        if (spec.includes('2027')) return 'pre2027';
        if (spec === '2026년' || dateNo.startsWith('2025/12/30')) return 'pre2026';
        return 'separate';
    }

    function computeExtInventoryModel() {
        const baseCatalog = [
            { id: 'EXT10096K', code: 'EXT10096K', name: 'ExT 100 ul Kit (96 rxn)' },
            { id: 'EXT1096K', code: 'EXT1096K', name: 'ExT 10 ul Kit (96 rxn)' },
            { id: 'EXT1000S', code: 'EXT1000S', name: 'ExT Starter Pack (192 rxn)' },
            { id: 'EXT1000', code: 'EXT1000', name: 'ExTransfection System' },
            { id: 'EXT10025K', code: 'EXT10025K', name: 'ExT 100 ul Kit (25 rxn)' },
            { id: 'EXT1025K', code: 'EXT1025K', name: 'ExT 10 ul Kit (25 rxn)' },
            { id: 'EXT1000S(Demo)', code: 'EXT1000S(Demo)', name: 'ExT Starter Pack (Demo)' },
            { id: 'EXT1000S(보상)', code: 'EXT1000S(보상)', name: 'ExT Starter Pack (보상판매)' },
            { id: 'EXT50T', code: 'EXT50T', name: 'ExTransfection Tube' }
        ];

        const makeBucket = () => ({
            buyQty: 0,
            buyPaidQty: 0,
            buySupply: 0,
            buyAmount: 0,
            unitPrice: 0,
            soldQty: 0,
            soldSupply: 0,
            soldAmount: 0,
            cogsSupply: 0,
            cogsAmount: 0,
            stockQty: 0,
            stockSupply: 0,
            stockValue: 0
        });

        const categories = baseCatalog.map(item => ({
            ...item,
            groups: {
                pre2026: makeBucket(),
                separate: makeBucket(),
                pre2027: makeBucket()
            }
        }));

        const ensureCategory = (normCode, rawCode, rawName) => {
            let cat = categories.find(c => c.id === normCode);
            if (!cat && normCode) {
                cat = {
                    id: normCode,
                    code: rawCode || normCode,
                    name: rawName || normCode,
                    groups: {
                        pre2026: makeBucket(),
                        separate: makeBucket(),
                        pre2027: makeBucket()
                    }
                };
                categories.push(cat);
            }
            return cat;
        };

        // 1. 매입 집계 (나노엔텍 선매입 통합 데이터 우선, 없으면 레거시 fallback)
        const isExtBaseRow = p => classifyExtPurchaseGroup(p) === 'pre2026';
        const hasUnifiedBaseRows = (state.extInvAddPurchaseData || []).some(isExtBaseRow);
        const purchaseRows = hasUnifiedBaseRows
            ? (state.extInvAddPurchaseData || [])
            : [
                ...(state.extInvPurchaseData || []).map(p => ({ ...p, spec: p.spec || '2026년' })),
                ...(state.extInvAddPurchaseData || [])
            ];

        purchaseRows.forEach(p => {
            const normCode = normalizeExtInvCode(p.code);
            const cat = ensureCategory(normCode, p.code, p.name);
            if (!cat) return;
            const grpKey = classifyExtPurchaseGroup(p);
            const b = cat.groups[grpKey];
            const qty = p.qty || 0;
            const sup = p.supplyAmount || 0;
            const tot = p.totalAmount || 0;
            b.buyQty += qty;
            b.buySupply += sup;
            b.buyAmount += tot;
            if (p.unitPrice > 0 || sup > 0) {
                b.buyPaidQty += qty;
                if (!b.unitPrice && p.unitPrice > 0) b.unitPrice = p.unitPrice;
            }
        });

        // 그룹별 유상 평균 매입단가(공급가) 확정
        categories.forEach(cat => {
            ['pre2026', 'separate', 'pre2027'].forEach(g => {
                const b = cat.groups[g];
                if (b.buyPaidQty > 0 && b.buySupply > 0) {
                    b.unitPrice = Math.round(b.buySupply / b.buyPaidQty);
                }
            });
        });

        // 2. 판매 집계 (단가 직매칭 + 선입선출 이월)
        const filteredSales = getFilteredExtInvSalesData();
        // 시간순(오래된 순)으로 처리해 FIFO 이월을 정확히 반영
        const salesAsc = [...filteredSales].sort((a, b) => (a.dateNo || '').localeCompare(b.dateNo || ''));

        const allocateSaleToOrder = (cat, qty, supplyAmt, totalAmt, order) => {
            if (qty <= 0) {
                // 일괄청구(수량 0) 행은 매출액만 대상 그룹에 귀속
                if (totalAmt > 0 || supplyAmt > 0) {
                    const b = cat.groups[order[0]];
                    if (b) {
                        b.soldSupply += supplyAmt;
                        b.soldAmount += totalAmt;
                    }
                }
                return;
            }
            let remQty = qty;
            let remSup = supplyAmt;
            let remAmt = totalAmt;
            for (let i = 0; i < order.length; i++) {
                const g = order[i];
                const b = cat.groups[g];
                const avail = Math.max(b.buyQty - b.soldQty, 0);
                if (i === order.length - 1) {
                    b.soldQty += remQty;
                    b.soldSupply += remSup;
                    b.soldAmount += remAmt;
                    remQty = 0;
                    remSup = 0;
                    remAmt = 0;
                } else if (avail > 0) {
                    const take = Math.min(remQty, avail);
                    const takeSup = take === remQty ? remSup : Math.round((supplyAmt * take) / qty);
                    const takeAmt = take === remQty ? remAmt : Math.round((totalAmt * take) / qty);
                    b.soldQty += take;
                    b.soldSupply += takeSup;
                    b.soldAmount += takeAmt;
                    remQty -= take;
                    remSup -= takeSup;
                    remAmt -= takeAmt;
                    if (remQty <= 0) break;
                }
            }
        };

        salesAsc.forEach(s => {
            const normCode = normalizeExtInvCode(s.code);
            if (!normCode) return;
            const cat = ensureCategory(normCode, s.code, s.name);
            if (!cat) return;

            const qty = s.qty || 0;
            const sup = s.supplyAmount || 0;
            const amt = s.totalAmount || 0;
            const saleUnitPrice = s.unitPrice || 0;
            const pg = (s.purchaseGroup || '').trim();
            const p26Price = cat.groups.pre2026.unitPrice || 0;
            const p27Price = cat.groups.pre2027.unitPrice || 0;

            let order = ['pre2026', 'separate', 'pre2027'];
            if (pg.includes('2027')) {
                order = ['pre2027', 'pre2026', 'separate'];
            } else if (pg.includes('별도')) {
                order = ['separate', 'pre2026', 'pre2027'];
            } else if (pg.includes('2026')) {
                order = ['pre2026', 'separate', 'pre2027'];
            } else if (normCode === 'EXT50T' || normCode === 'EXT1000S(보상)') {
                order = ['separate'];
            } else if (normCode === 'EXT1000') {
                order = ['pre2027'];
            } else if (normCode === 'EXT1000S(Demo)') {
                order = ['pre2026'];
            } else if (saleUnitPrice > 0 && p27Price > 0 && saleUnitPrice === p27Price && saleUnitPrice !== p26Price) {
                order = ['pre2027', 'pre2026', 'separate'];
            } else if (cat.groups.pre2026.buyQty === 0 && cat.groups.separate.buyQty > 0) {
                order = ['separate', 'pre2027'];
            } else if (cat.groups.pre2026.buyQty === 0 && cat.groups.separate.buyQty === 0 && cat.groups.pre2027.buyQty > 0) {
                order = ['pre2027'];
            }

            allocateSaleToOrder(cat, qty, sup, amt, order);
        });

        // 3. 잔여수량, 추정 판매원가(COGS), 매출총이익 및 재고평가액 산출
        const makeTotal = label => ({
            label,
            buyQty: 0,
            buySupply: 0,
            buyAmount: 0,
            soldQty: 0,
            soldSupply: 0,
            soldAmount: 0,
            cogsSupply: 0,
            cogsAmount: 0,
            grossProfitSupply: 0,
            grossProfitAmount: 0,
            stockQty: 0,
            stockSupply: 0,
            stockValue: 0
        });
        const groupTotals = {
            pre2026: makeTotal('2026년 매입'),
            separate: makeTotal('별도수량'),
            pre2027: makeTotal('2027년 할인매입'),
            all: makeTotal('전체 통합')
        };

        categories.forEach(cat => {
            ['pre2026', 'separate', 'pre2027'].forEach(g => {
                const b = cat.groups[g];
                b.stockQty = Math.max(b.buyQty - b.soldQty, 0);
                const avgSupUnit = b.buyQty > 0 ? (b.buySupply / b.buyQty) : 0;
                const avgVatUnit = b.buyQty > 0 ? (b.buyAmount / b.buyQty) : 0;
                b.cogsSupply = b.soldQty > 0 ? Math.round(b.soldQty * avgSupUnit) : 0;
                b.cogsAmount = b.soldQty > 0 ? Math.round(b.soldQty * avgVatUnit) : 0;
                b.stockSupply = b.stockQty > 0 ? Math.round(b.stockQty * avgSupUnit) : 0;
                b.stockValue = b.stockQty > 0 ? Math.round(b.stockQty * avgVatUnit) : 0;

                groupTotals[g].buyQty += b.buyQty;
                groupTotals[g].buySupply += b.buySupply;
                groupTotals[g].buyAmount += b.buyAmount;
                groupTotals[g].soldQty += b.soldQty;
                groupTotals[g].soldSupply += b.soldSupply;
                groupTotals[g].soldAmount += b.soldAmount;
                groupTotals[g].cogsSupply += b.cogsSupply;
                groupTotals[g].cogsAmount += b.cogsAmount;
                groupTotals[g].stockQty += b.stockQty;
                groupTotals[g].stockSupply += b.stockSupply;
                groupTotals[g].stockValue += b.stockValue;
            });

            cat.totalBuyQty = cat.groups.pre2026.buyQty + cat.groups.separate.buyQty + cat.groups.pre2027.buyQty;
            cat.totalBuySupply = cat.groups.pre2026.buySupply + cat.groups.separate.buySupply + cat.groups.pre2027.buySupply;
            cat.totalBuyAmount = cat.groups.pre2026.buyAmount + cat.groups.separate.buyAmount + cat.groups.pre2027.buyAmount;
            cat.totalSoldQty = cat.groups.pre2026.soldQty + cat.groups.separate.soldQty + cat.groups.pre2027.soldQty;
            cat.totalSoldSupply = cat.groups.pre2026.soldSupply + cat.groups.separate.soldSupply + cat.groups.pre2027.soldSupply;
            cat.totalSoldAmount = cat.groups.pre2026.soldAmount + cat.groups.separate.soldAmount + cat.groups.pre2027.soldAmount;
            cat.totalCogsSupply = cat.groups.pre2026.cogsSupply + cat.groups.separate.cogsSupply + cat.groups.pre2027.cogsSupply;
            cat.totalCogsAmount = cat.groups.pre2026.cogsAmount + cat.groups.separate.cogsAmount + cat.groups.pre2027.cogsAmount;
            cat.totalStockQty = cat.groups.pre2026.stockQty + cat.groups.separate.stockQty + cat.groups.pre2027.stockQty;
            cat.totalStockSupply = cat.groups.pre2026.stockSupply + cat.groups.separate.stockSupply + cat.groups.pre2027.stockSupply;
            cat.totalStockValue = cat.groups.pre2026.stockValue + cat.groups.separate.stockValue + cat.groups.pre2027.stockValue;

            groupTotals.all.buyQty += cat.totalBuyQty;
            groupTotals.all.buySupply += cat.totalBuySupply;
            groupTotals.all.buyAmount += cat.totalBuyAmount;
            groupTotals.all.soldQty += cat.totalSoldQty;
            groupTotals.all.soldSupply += cat.totalSoldSupply;
            groupTotals.all.soldAmount += cat.totalSoldAmount;
            groupTotals.all.cogsSupply += cat.totalCogsSupply;
            groupTotals.all.cogsAmount += cat.totalCogsAmount;
            groupTotals.all.stockQty += cat.totalStockQty;
            groupTotals.all.stockSupply += cat.totalStockSupply;
            groupTotals.all.stockValue += cat.totalStockValue;
        });

        ['pre2026', 'separate', 'pre2027', 'all'].forEach(g => {
            groupTotals[g].grossProfitSupply = groupTotals[g].soldSupply - groupTotals[g].cogsSupply;
            groupTotals[g].grossProfitAmount = groupTotals[g].soldAmount - groupTotals[g].cogsAmount;
        });

        return { categories, groupTotals, filteredSales };
    }

    function renderExtInventoryView() {
        const activeTab = state.extInvStockTab || 'all';
        document.querySelectorAll('#ext-inv-stock-tabs .filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.extStockTab === activeTab);
        });

        const { categories, groupTotals } = computeExtInventoryModel();
        const activeSummary = groupTotals[activeTab] || groupTotals.all;

        // 1. 상단 4개 KPI 요약 카드 (판매 대비 매입금액 · 판매 매출액 · 매출총이익 · 재고평가액)
        const summaryContainer = document.getElementById('ext-inv-summary-cards');
        if (summaryContainer) {
            const tabLabel = activeSummary.label || '전체 통합';
            const cogsTax = activeSummary.cogsAmount - activeSummary.cogsSupply;
            const soldTax = activeSummary.soldAmount - activeSummary.soldSupply;
            const gpAmt = activeSummary.grossProfitAmount;
            const gpSup = activeSummary.grossProfitSupply;
            const costRate = activeSummary.soldAmount > 0 ? ((activeSummary.cogsAmount / activeSummary.soldAmount) * 100).toFixed(1) : '0.0';
            const marginRate = activeSummary.soldAmount > 0 ? ((gpAmt / activeSummary.soldAmount) * 100).toFixed(1) : '0.0';

            summaryContainer.innerHTML = [
                createSummaryCard(
                    'indigo',
                    ICONS.purchase,
                    `판매 대비 매입금액 (${tabLabel})`,
                    formatCurrency(activeSummary.cogsAmount),
                    `공급가 ${formatCurrency(activeSummary.cogsSupply)} · 세액 ${formatCurrency(cogsTax)} · ${activeSummary.soldQty.toLocaleString()}개 (원가율 ${costRate}%)`
                ),
                createSummaryCard(
                    'blue',
                    ICONS.sales,
                    `판매 매출액 (${tabLabel})`,
                    formatCurrency(activeSummary.soldAmount),
                    `공급가 ${formatCurrency(activeSummary.soldSupply)} · 세액 ${formatCurrency(soldTax)} · ${activeSummary.soldQty.toLocaleString()}개`
                ),
                createSummaryCard(
                    gpAmt >= 0 ? 'emerald' : 'rose',
                    ICONS.profit,
                    `매출총이익 (${tabLabel})`,
                    `${gpAmt >= 0 ? '' : '-'}${formatCurrency(Math.abs(gpAmt))}`,
                    `마진율 ${marginRate}% · 공급가 이익 ${gpSup >= 0 ? '' : '-'}${formatCurrency(Math.abs(gpSup))}`
                ),
                createSummaryCard(
                    'amber',
                    ICONS.count,
                    `재고평가액 (${tabLabel})`,
                    formatCurrency(activeSummary.stockValue),
                    `잔여 ${activeSummary.stockQty.toLocaleString()}개 · 공급가 기준 ${formatCurrency(activeSummary.stockSupply)}`
                )
            ].join('');
        }

        // 2. 3개 재고 그룹 요약 미니카드 바 렌더링
        const groupCardsEl = document.getElementById('ext-inv-group-cards');
        if (groupCardsEl) {
            const cardDefs = [
                { key: 'pre2026', title: '2026년 매입', accent: '#4f46e5', badge: '2026 선매입 단가' },
                { key: 'pre2027', title: '2027년 할인매입', accent: '#059669', badge: '2027 할인매입 단가' },
                { key: 'separate', title: '별도수량', accent: '#d97706', badge: '별도·보상·튜브' }
            ];
            groupCardsEl.innerHTML = cardDefs.map(cd => {
                const g = groupTotals[cd.key];
                const isSelected = activeTab === cd.key;
                const rate = g.buyQty > 0 ? ((g.soldQty / g.buyQty) * 100).toFixed(1) : '0.0';
                return `
                    <div data-ext-group-card="${cd.key}" style="cursor:pointer; padding:12px 14px; border-radius:10px; background:var(--bg-card); border:${isSelected ? `2px solid ${cd.accent}` : '1px solid var(--border-subtle)'}; box-shadow:${isSelected ? 'var(--shadow-md)' : 'none'}; transition:all 0.15s ease;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <span style="font-weight:800; font-size:0.9rem; color:var(--text-primary);">${cd.title}</span>
                            <span style="font-size:0.72rem; font-weight:700; color:${cd.accent}; background:${cd.accent}15; padding:2px 8px; border-radius:999px;">${cd.badge}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:baseline; font-size:0.82rem; color:var(--text-secondary); margin-bottom:4px;">
                            <span>매입 <strong style="color:var(--text-primary);">${g.buyQty.toLocaleString()}개</strong> (${formatShortCurrency(g.buyAmount)})</span>
                            <span>판매 <strong style="color:var(--accent-indigo);">${g.soldQty.toLocaleString()}개</strong> (${rate}%)</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:baseline; font-size:0.84rem; padding-top:6px; border-top:1px dashed var(--border-subtle);">
                            <span style="color:var(--text-secondary);">재고수량</span>
                            <span><strong style="color:${cd.accent}; font-size:0.95rem;">${g.stockQty.toLocaleString()}개</strong> <span style="font-size:0.76rem; color:var(--text-tertiary);">(${formatShortCurrency(g.stockValue)})</span></span>
                        </div>
                    </div>
                `;
            }).join('');

            groupCardsEl.querySelectorAll('[data-ext-group-card]').forEach(el => {
                el.addEventListener('click', () => {
                    const key = el.dataset.extGroupCard;
                    state.extInvStockTab = (state.extInvStockTab === key) ? 'all' : key;
                    renderExtInventoryView();
                });
            });
        }

        // 3. 서브타이틀 업데이트
        const subtitleEl = document.getElementById('ext-inv-stock-subtitle');
        if (subtitleEl) {
            const subMap = {
                all: '2026년 매입수량 · 2027년 매입수량 · 별도수량을 매입단가 기준으로 구분 집계합니다. (상단 탭 또는 카드 클릭 시 단가별 상세 재고 확인)',
                pre2026: '2026년 매입 (2025/12/30 선매입 · 1,250,000 / 420,000 / 8,500,000원 단가 기준) 품목별 재고 현황',
                pre2027: '2027년 할인매입 (2026/09/28 할인선매입 · 1,000,000 / 336,000 / 6,300,000 / 4,900,000원 할인단가 기준) 품목별 재고 현황',
                separate: '별도수량 (별도구매·별도매입·보상판매 및 2026년 매입 초과 소진분) 품목별 재고 현황'
            };
            subtitleEl.textContent = subMap[activeTab] || subMap.all;
        }

        // 4. 품목별 재고 현황 테이블 렌더링
        const thead = document.getElementById('ext-inv-thead');
        const tbody = document.getElementById('ext-inv-tbody');
        const tfoot = document.getElementById('ext-inv-tfoot');

        const makeStatusBadge = stockQty => {
            if (stockQty <= 0) return '<span class="tag correction">품절</span>';
            if (stockQty <= 5) return '<span class="tag correction" style="background:rgba(245,158,11,0.1);color:var(--accent-amber);">재고 부족</span>';
            return '<span class="tag normal" style="background:rgba(16,185,129,0.1);color:var(--accent-emerald);">보유중</span>';
        };

        if (tbody) {
            if (activeTab === 'all') {
                if (thead) {
                    thead.innerHTML = `
                        <tr>
                            <th class="ext-col-code">품목코드</th>
                            <th class="ext-col-buy ext-group-start">2026년 매입수량</th>
                            <th class="ext-col-buy">2027년 매입수량</th>
                            <th class="ext-col-buy-narrow">별도수량</th>
                            <th class="ext-col-pair-qty ext-group-start">판매수량</th>
                            <th class="ext-col-pair-amt">판매금액</th>
                            <th class="ext-col-pair-qty ext-group-start">재고수량</th>
                            <th class="ext-col-pair-amt-wide">재고평가금액</th>
                            <th class="ext-col-status ext-group-start">상태</th>
                        </tr>
                    `;
                }

                const displayList = categories.filter(c => c.totalBuyQty > 0 || c.totalSoldQty > 0);
                const fmtQtyCell = (b, color) => {
                    if (b.buyQty === 0) return '<span style="color:var(--text-tertiary);">0개</span>';
                    return `<span style="font-weight:700; color:var(--text-primary);">${b.buyQty.toLocaleString()}개</span><br><span style="font-size:0.73rem; color:${b.stockQty <= 0 ? 'var(--text-tertiary)' : color};">재고 ${b.stockQty.toLocaleString()}개</span>`;
                };

                tbody.innerHTML = displayList.map(c => {
                    const soldRate = c.totalBuyQty > 0 ? ((c.totalSoldQty / c.totalBuyQty) * 100).toFixed(1) : '0.0';
                    return `
                        <tr>
                            <td class="ext-col-code" style="font-family:monospace;font-size:0.86rem;font-weight:700;color:var(--text-primary);" title="${escapeHtmlNgs(c.name)}">${c.code}</td>
                            <td class="ext-col-buy ext-group-start">${fmtQtyCell(c.groups.pre2026, '#4f46e5')}</td>
                            <td class="ext-col-buy">${fmtQtyCell(c.groups.pre2027, '#059669')}</td>
                            <td class="ext-col-buy-narrow">${fmtQtyCell(c.groups.separate, '#d97706')}</td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:600;color:var(--accent-indigo);">${c.totalSoldQty.toLocaleString()}개<br><span style="font-size:0.73rem;color:var(--text-tertiary);">(${soldRate}%)</span></td>
                            <td class="ext-col-pair-amt" style="font-variant-numeric:tabular-nums;color:var(--accent-indigo);font-weight:600;">${c.totalSoldAmount.toLocaleString()}원</td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:800;color:${c.totalStockQty <= 5 ? 'var(--accent-rose)' : 'var(--text-primary)'}">${c.totalStockQty.toLocaleString()}개</td>
                            <td class="ext-col-pair-amt-wide" style="font-variant-numeric:tabular-nums;font-weight:700;color:var(--text-primary);">${c.totalStockValue.toLocaleString()}원</td>
                            <td class="ext-col-status ext-group-start">${makeStatusBadge(c.totalStockQty)}</td>
                        </tr>
                    `;
                }).join('');

                if (tfoot) {
                    const g26 = groupTotals.pre2026;
                    const g27 = groupTotals.pre2027;
                    const gSep = groupTotals.separate;
                    const gAll = groupTotals.all;
                    tfoot.innerHTML = `
                        <tr class="total-row">
                            <td class="ext-col-code" style="font-weight:800;">합계</td>
                            <td class="ext-col-buy ext-group-start" style="font-weight:800;">${g26.buyQty.toLocaleString()}개<br><span style="font-size:0.73rem;color:#4f46e5;">재고 ${g26.stockQty.toLocaleString()}개</span></td>
                            <td class="ext-col-buy" style="font-weight:800;">${g27.buyQty.toLocaleString()}개<br><span style="font-size:0.73rem;color:#059669;">재고 ${g27.stockQty.toLocaleString()}개</span></td>
                            <td class="ext-col-buy-narrow" style="font-weight:800;">${gSep.buyQty.toLocaleString()}개<br><span style="font-size:0.73rem;color:#d97706;">재고 ${gSep.stockQty.toLocaleString()}개</span></td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:800;color:var(--accent-indigo);">${gAll.soldQty.toLocaleString()}개</td>
                            <td class="ext-col-pair-amt" style="font-weight:800;font-variant-numeric:tabular-nums;color:var(--accent-indigo);">${gAll.soldAmount.toLocaleString()}원</td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:800;">${gAll.stockQty.toLocaleString()}개</td>
                            <td class="ext-col-pair-amt-wide" style="font-weight:800;font-variant-numeric:tabular-nums;color:var(--text-primary);">${gAll.stockValue.toLocaleString()}원</td>
                            <td class="ext-col-status ext-group-start" style="font-weight:800;color:var(--text-tertiary);">-</td>
                        </tr>
                    `;
                }
            } else {
                const qtyColLabel = activeTab === 'pre2026' ? '2026년 매입수량' : (activeTab === 'pre2027' ? '2027년 매입수량' : '별도수량');
                if (thead) {
                    thead.innerHTML = `
                        <tr>
                            <th class="ext-col-code">품목코드</th>
                            <th class="ext-col-unit ext-group-start">매입단가(공급가)</th>
                            <th class="ext-col-pair-qty">${qtyColLabel}</th>
                            <th class="ext-col-pair-amt">매입금액(VAT)</th>
                            <th class="ext-col-pair-qty ext-group-start">판매수량</th>
                            <th class="ext-col-pair-amt">판매금액</th>
                            <th class="ext-col-pair-qty ext-group-start">재고수량</th>
                            <th class="ext-col-pair-amt">재고평가금액</th>
                            <th class="ext-col-status ext-group-start">상태</th>
                        </tr>
                    `;
                }

                const displayList = categories.filter(c => {
                    const b = c.groups[activeTab];
                    return b && (b.buyQty > 0 || b.soldQty > 0);
                });

                tbody.innerHTML = displayList.map(c => {
                    const b = c.groups[activeTab];
                    const soldRate = b.buyQty > 0 ? ((b.soldQty / b.buyQty) * 100).toFixed(1) : '0.0';
                    const unitPriceText = b.unitPrice > 0 ? `${b.unitPrice.toLocaleString()}원` : '<span style="color:var(--text-tertiary);">무상</span>';
                    return `
                        <tr>
                            <td class="ext-col-code" style="font-family:monospace;font-size:0.86rem;font-weight:700;color:var(--text-primary);" title="${escapeHtmlNgs(c.name)}">${c.code}</td>
                            <td class="ext-col-unit ext-group-start" style="font-variant-numeric:tabular-nums;color:var(--text-secondary);">${unitPriceText}</td>
                            <td class="ext-col-pair-qty" style="font-weight:600;">${b.buyQty.toLocaleString()}개</td>
                            <td class="ext-col-pair-amt" style="font-variant-numeric:tabular-nums;">${b.buyAmount.toLocaleString()}원</td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:600;color:var(--accent-indigo);">${b.soldQty.toLocaleString()}개<br><span style="font-size:0.73rem;color:var(--text-tertiary);">(${soldRate}%)</span></td>
                            <td class="ext-col-pair-amt" style="font-variant-numeric:tabular-nums;color:var(--accent-indigo);font-weight:600;">${b.soldAmount.toLocaleString()}원</td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:800;color:${b.stockQty <= 5 ? 'var(--accent-rose)' : 'var(--text-primary)'}">${b.stockQty.toLocaleString()}개</td>
                            <td class="ext-col-pair-amt" style="font-variant-numeric:tabular-nums;font-weight:700;">${b.stockValue.toLocaleString()}원</td>
                            <td class="ext-col-status ext-group-start">${makeStatusBadge(b.stockQty)}</td>
                        </tr>
                    `;
                }).join('');

                if (tfoot) {
                    const g = activeSummary;
                    const totRate = g.buyQty > 0 ? ((g.soldQty / g.buyQty) * 100).toFixed(1) : '0.0';
                    tfoot.innerHTML = `
                        <tr class="total-row">
                            <td colspan="2" class="ext-col-code" style="font-weight:800;">${g.label} 합계</td>
                            <td class="ext-col-pair-qty" style="font-weight:800;">${g.buyQty.toLocaleString()}개</td>
                            <td class="ext-col-pair-amt" style="font-weight:800;font-variant-numeric:tabular-nums;">${g.buyAmount.toLocaleString()}원</td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:800;color:var(--accent-indigo);">${g.soldQty.toLocaleString()}개<br><span style="font-size:0.73rem;color:var(--text-tertiary);">(${totRate}%)</span></td>
                            <td class="ext-col-pair-amt" style="font-weight:800;font-variant-numeric:tabular-nums;color:var(--accent-indigo);">${g.soldAmount.toLocaleString()}원</td>
                            <td class="ext-col-pair-qty ext-group-start" style="font-weight:800;">${g.stockQty.toLocaleString()}개</td>
                            <td class="ext-col-pair-amt" style="font-weight:800;font-variant-numeric:tabular-nums;">${g.stockValue.toLocaleString()}원</td>
                            <td class="ext-col-status ext-group-start" style="font-weight:800;color:var(--text-tertiary);">-</td>
                        </tr>
                    `;
                }
            }
        }

        // 5. 매입 현황 테이블
        renderExtInvAddPurchaseList();

        // 6. 판매 현황 리스트
        renderExtInvSalesList();
    }

    function renderExtInvAddPurchaseList() {
        const allData = state.extInvAddPurchaseData || [];
        const filterKey = state.extInvPurchaseFilter || 'all';
        document.querySelectorAll('#ext-inv-purchase-filter .filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.extPurchaseFilter === filterKey);
        });

        const data = filterKey === 'all'
            ? allData
            : allData.filter(r => classifyExtPurchaseGroup(r) === filterKey);

        const tbody = document.getElementById('ext-inv-add-purchase-tbody');
        const tfoot = document.getElementById('ext-inv-add-purchase-tfoot');
        if (!tbody) return;

        if (data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="text-center" style="padding:24px 0; color:var(--text-tertiary); font-weight:500;">선택한 구분에 해당하는 매입 내역이 없습니다.</td>
                </tr>
            `;
            if (tfoot) tfoot.innerHTML = '';
            return;
        }

        tbody.innerHTML = data.map(r => `
            <tr>
                <td style="white-space:nowrap;">${escapeHtmlNgs(r.dateNo || '-')}</td>
                <td class="text-center" style="white-space:nowrap;">${escapeHtmlNgs(r.category || '-')}</td>
                <td style="white-space:nowrap; color:var(--text-secondary);">${escapeHtmlNgs(r.spec || '-')}</td>
                <td style="font-family:monospace;font-size:0.82rem;color:var(--accent-indigo); white-space:nowrap;">${escapeHtmlNgs(r.code || '-')}</td>
                <td style="font-weight:600; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtmlNgs(r.name || '')}">${escapeHtmlNgs(r.name || '-')}</td>
                <td class="text-center" style="font-weight:600;">${(r.qty || 0).toLocaleString()}개</td>
                <td class="text-right">${r.unitPrice > 0 ? r.unitPrice.toLocaleString() + '원' : '-'}</td>
                <td class="text-right">${r.supplyAmount > 0 ? r.supplyAmount.toLocaleString() + '원' : '-'}</td>
                <td class="text-right">${r.taxAmount > 0 ? r.taxAmount.toLocaleString() + '원' : '-'}</td>
                <td class="text-right" style="font-weight:600;color:var(--text-primary);">${r.totalAmount > 0 ? r.totalAmount.toLocaleString() + '원' : '-'}</td>
            </tr>
        `).join('');

        const totalQty = data.reduce((s, r) => s + (r.qty || 0), 0);
        const totalSupply = data.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const totalTax = data.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const totalAmount = data.reduce((s, r) => s + (r.totalAmount || 0), 0);
        const filterLabelMap = { all: '전체', pre2026: '2026년 매입', pre2027: '2027년 할인매입', separate: '별도매입' };
        const filterLabel = filterLabelMap[filterKey] || '전체';

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td colspan="5" class="text-center">${filterLabel} 합계 (${data.length.toLocaleString()}건)</td>
                    <td class="text-center">${totalQty.toLocaleString()}개</td>
                    <td class="text-right">-</td>
                    <td class="text-right">${totalSupply.toLocaleString()}원</td>
                    <td class="text-right">${totalTax.toLocaleString()}원</td>
                    <td class="text-right" style="color:var(--accent-indigo);">${totalAmount.toLocaleString()}원</td>
                </tr>
            `;
        }
    }

    function renderExtInvSalesList(searchTerm = '') {
        const data = getFilteredExtInvSalesData();
        const filtered = searchTerm
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.name && r.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (r.code && r.code.toLowerCase().includes(searchTerm.toLowerCase())))
            : data;

        const totalQty = filtered.reduce((s, r) => s + (r.qty || 0), 0);
        const totalAmount = filtered.reduce((s, r) => s + (r.totalAmount || 0), 0);
        const totalSupply = filtered.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const totalTax = filtered.reduce((s, r) => s + (r.taxAmount || 0), 0);

        const tbody = document.getElementById('ext-inv-sales-tbody');
        if (tbody) {
            tbody.innerHTML = filtered.map((r) => `
                <tr>
                    <td>${(r.dateNo || '').split(' ')[0]}</td>
                    <td>${r.buyer || '-'}</td>
                    <td style="font-family:monospace;font-size:0.82rem;color:var(--text-secondary);">${r.code || '-'}</td>
                    <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;">${r.name || '-'}</td>
                    <td class="text-center">${(r.qty || 0).toLocaleString()}</td>
                    <td class="text-right amount" style="color:var(--text-secondary);">${(r.unitPrice || 0).toLocaleString()}원</td>
                    <td class="text-right amount ${r.totalAmount < 0 ? 'negative' : ''}">${(r.totalAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.supplyAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.taxAmount || 0).toLocaleString()}원</td>
                </tr>
            `).join('');
        }

        const tfoot = document.getElementById('ext-inv-sales-tfoot');
        if (tfoot) {
            tfoot.innerHTML = filtered.length > 0 ? `
                <tr class="total-row">
                    <td colspan="4" class="text-center">합계</td>
                    <td class="text-center">${totalQty.toLocaleString()}개</td>
                    <td class="text-right">-</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${totalAmount.toLocaleString()}원</td>
                    <td class="text-right amount">${totalSupply.toLocaleString()}원</td>
                    <td class="text-right amount">${totalTax.toLocaleString()}원</td>
                </tr>
            ` : '';
        }

        const footer = document.getElementById('ext-inv-sales-footer');
        if (footer) {
            footer.innerHTML = `
                <span>${filtered.length}건 조회됨 (총 수량: ${totalQty.toLocaleString()}개)</span>
                <span class="table-footer-total" style="display:flex; gap:18px; flex-wrap:wrap; align-items:center;">
                    <span>합계금액: <strong style="color:var(--accent-indigo);">${formatFullCurrency(totalAmount)}</strong></span>
                    <span>공급가액: <strong>${formatFullCurrency(totalSupply)}</strong></span>
                    <span>부가세: <strong>${formatFullCurrency(totalTax)}</strong></span>
                </span>
            `;
        }
    }

    // ===== NGS 재고관리 및 년·분기·월 결산 보고서 =====
    function escapeHtmlNgs(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getNgsInventorySummaryByCode() {
        const map = new Map();

        (state.ngsInvPurchaseData || []).forEach(p => {
            const code = (p.code || '미지정').trim();
            if (!map.has(code)) {
                map.set(code, {
                    code,
                    name: p.name || code,
                    buyQty: 0,
                    buySupply: 0,
                    buyTax: 0,
                    buyTotal: 0,
                    buyCount: 0,
                    soldQty: 0,
                    soldSupply: 0,
                    soldTax: 0,
                    soldTotal: 0,
                    soldCount: 0
                });
            }
            const entry = map.get(code);
            if ((!entry.name || entry.name === code) && p.name) entry.name = p.name;
            entry.buyQty += p.qty || 0;
            entry.buySupply += p.supplyAmount || 0;
            entry.buyTax += p.taxAmount || 0;
            entry.buyTotal += p.totalAmount || 0;
            entry.buyCount += 1;
        });

        (state.ngsInvSalesData || []).forEach(s => {
            const code = (s.code || '미지정').trim();
            if (!map.has(code)) {
                map.set(code, {
                    code,
                    name: s.name || code,
                    buyQty: 0,
                    buySupply: 0,
                    buyTax: 0,
                    buyTotal: 0,
                    buyCount: 0,
                    soldQty: 0,
                    soldSupply: 0,
                    soldTax: 0,
                    soldTotal: 0,
                    soldCount: 0
                });
            }
            const entry = map.get(code);
            if ((!entry.name || entry.name === code) && s.name) entry.name = s.name;
            entry.soldQty += s.qty || 0;
            entry.soldSupply += s.supplyAmount || 0;
            entry.soldTax += s.taxAmount || 0;
            entry.soldTotal += s.totalAmount || 0;
            entry.soldCount += 1;
        });

        const list = [];
        map.forEach(entry => {
            const avgBuySupply = entry.buyQty > 0 ? entry.buySupply / entry.buyQty : 0;
            const avgBuyTotal = entry.buyQty > 0 ? entry.buyTotal / entry.buyQty : 0;
            const avgSoldSupply = entry.soldQty > 0 ? entry.soldSupply / entry.soldQty : 0;
            const avgSoldTotal = entry.soldQty > 0 ? entry.soldTotal / entry.soldQty : 0;
            const stockQty = entry.buyQty - entry.soldQty;
            const stockValueSupply = stockQty > 0 ? Math.round(stockQty * avgBuySupply) : 0;
            const stockValueTotal = stockQty > 0 ? Math.round(stockQty * avgBuyTotal) : 0;
            const soldRate = entry.buyQty > 0 ? (entry.soldQty / entry.buyQty) * 100 : (entry.soldQty > 0 ? 100 : 0);

            list.push({
                ...entry,
                avgBuySupply,
                avgBuyTotal,
                avgSoldSupply,
                avgSoldTotal,
                stockQty,
                stockValueSupply,
                stockValueTotal,
                soldRate
            });
        });

        list.sort((a, b) => (b.soldSupply + b.buySupply) - (a.soldSupply + a.buySupply));
        return list;
    }

    function getNgsFilteredRecords(records, applyYearFilter = true) {
        let list = records || [];
        if (applyYearFilter && state.ngsReportYear && state.ngsReportYear !== 'all') {
            list = list.filter(r => r.year === state.ngsReportYear);
        }
        if (state.currentPeriod === 'yearly' && state.selectedSubPeriod) {
            list = list.filter(r => r.year === state.selectedSubPeriod);
        } else if (state.currentPeriod === 'monthly' && state.selectedSubPeriod) {
            list = list.filter(r => r.month === state.selectedSubPeriod);
        } else if (state.currentPeriod === 'quarterly' && state.selectedSubPeriod) {
            list = list.filter(r => r.quarter === state.selectedSubPeriod);
        }
        return list;
    }

    function populateNgsYearFilter() {
        const select = document.getElementById('ngs-report-year-filter');
        if (!select) return;

        const years = new Set();
        (state.ngsInvPurchaseData || []).forEach(r => { if (r.year) years.add(r.year); });
        (state.ngsInvSalesData || []).forEach(r => { if (r.year) years.add(r.year); });
        const sortedYears = [...years].sort().reverse();

        const currentVal = state.ngsReportYear || 'all';
        let optionsHtml = '<option value="all">전체 연도</option>';
        sortedYears.forEach(y => {
            optionsHtml += `<option value="${y}" ${currentVal === y ? 'selected' : ''}>${y}년</option>`;
        });
        select.innerHTML = optionsHtml;
    }

    function renderNgsInventoryView() {
        populateNgsYearFilter();

        // Sync active tab classes
        document.querySelectorAll('#ngs-report-period-tabs .filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.ngsGranularity === state.ngsReportGranularity);
        });
        document.querySelectorAll('#ngs-report-basis-tabs .filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.ngsBasis === state.ngsReportBasis);
        });
        document.querySelectorAll('#ngs-stock-status-filter .filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.stockStatus === state.ngsStockStatusFilter);
        });

        const skuSummary = getNgsInventorySummaryByCode();
        const avgCostMap = new Map();
        skuSummary.forEach(item => {
            avgCostMap.set(item.code, {
                supply: item.avgBuySupply,
                total: item.avgBuyTotal
            });
        });

        renderNgsSummaryCards(skuSummary, avgCostMap);
        renderNgsReport(avgCostMap);
        renderNgsStockTable(skuSummary, (document.getElementById('ngs-inv-stock-search') || {}).value || '');
        renderNgsSalesList((document.getElementById('ngs-inv-sales-search') || {}).value || '');
        renderNgsPurchaseList((document.getElementById('ngs-inv-purchase-search') || {}).value || '');
    }

    function renderNgsSummaryCards(skuSummary, avgCostMap) {
        const container = document.getElementById('ngs-inv-summary-cards');
        if (!container) return;

        const isTotal = state.ngsReportBasis === 'total';
        const basisLabel = isTotal ? '합계(VAT포함)' : '공급가액';

        const purchases = getNgsFilteredRecords(state.ngsInvPurchaseData, true);
        const sales = getNgsFilteredRecords(state.ngsInvSalesData, true);

        const buySupply = purchases.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const buyTax = purchases.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const buyTotal = purchases.reduce((s, r) => s + (r.totalAmount || 0), 0);
        const buyQty = purchases.reduce((s, r) => s + (r.qty || 0), 0);

        const soldSupply = sales.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const soldTax = sales.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const soldTotal = sales.reduce((s, r) => s + (r.totalAmount || 0), 0);
        const soldQty = sales.reduce((s, r) => s + (r.qty || 0), 0);

        const estCogs = sales.reduce((s, r) => {
            const c = avgCostMap.get((r.code || '미지정').trim());
            const unitCost = c ? (isTotal ? c.total : c.supply) : 0;
            return s + Math.round((r.qty || 0) * unitCost);
        }, 0);

        const buyAmt = isTotal ? buyTotal : buySupply;
        const soldAmt = isTotal ? soldTotal : soldSupply;
        const grossProfit = soldAmt - estCogs;
        const marginRate = soldAmt > 0 ? ((grossProfit / soldAmt) * 100).toFixed(1) : '0.0';
        const cashDiff = soldAmt - buyAmt;

        // 누적 재고 평가액 (양수 재고 기준)
        const totalPositiveStockQty = skuSummary.reduce((s, i) => s + (i.stockQty > 0 ? i.stockQty : 0), 0);
        const totalNetStockQty = skuSummary.reduce((s, i) => s + i.stockQty, 0);
        const totalStockVal = skuSummary.reduce((s, i) => s + (isTotal ? i.stockValueTotal : i.stockValueSupply), 0);
        const inStockSkuCount = skuSummary.filter(i => i.stockQty > 0).length;
        const negSkuCount = skuSummary.filter(i => i.stockQty < 0).length;

        let scopeLabel = '전체 기간';
        if (state.currentPeriod === 'yearly' && state.selectedSubPeriod) {
            scopeLabel = getYearLabel(state.selectedSubPeriod);
        } else if (state.currentPeriod === 'monthly' && state.selectedSubPeriod) {
            scopeLabel = getMonthLabel(state.selectedSubPeriod);
        } else if (state.currentPeriod === 'quarterly' && state.selectedSubPeriod) {
            scopeLabel = getQuarterLabel(state.selectedSubPeriod);
        } else if (state.ngsReportYear && state.ngsReportYear !== 'all') {
            scopeLabel = `${state.ngsReportYear}년`;
        }

        container.innerHTML = [
            createSummaryCard(
                'indigo',
                ICONS.purchase,
                `총 매입액 (${scopeLabel} · ${basisLabel})`,
                formatCurrency(buyAmt),
                `공급가 ${formatCurrency(buySupply)} · 세액 ${formatCurrency(buyTax)} · ${buyQty.toLocaleString()}개 (${purchases.length}건)`
            ),
            createSummaryCard(
                'blue',
                ICONS.sales,
                `총 판매 매출 (${scopeLabel} · ${basisLabel})`,
                formatCurrency(soldAmt),
                `공급가 ${formatCurrency(soldSupply)} · 세액 ${formatCurrency(soldTax)} · ${soldQty.toLocaleString()}개 (${sales.length}건)`
            ),
            createSummaryCard(
                grossProfit >= 0 ? 'emerald' : 'rose',
                ICONS.profit,
                `추정 매출총이익 (${scopeLabel})`,
                formatCurrency(grossProfit),
                `마진율 ${marginRate}% · 추정원가 ${formatCurrency(estCogs)} · 수지 ${cashDiff >= 0 ? '+' : ''}${formatCurrency(cashDiff)}`
            ),
            createSummaryCard(
                'amber',
                ICONS.count,
                `현재 보유 재고 평가액 (누적 · ${basisLabel})`,
                formatCurrency(totalStockVal),
                `보유 ${inStockSkuCount}종 · 보유수량 ${totalPositiveStockQty.toLocaleString()}개 (순재고 ${totalNetStockQty.toLocaleString()}개${negSkuCount > 0 ? ` · 확인필요 ${negSkuCount}종` : ''})`
            )
        ].join('');
    }

    function buildNgsPeriodRows(avgCostMap) {
        const granularity = state.ngsReportGranularity || 'yearly';
        const yearFilter = state.ngsReportYear || 'all';
        const isTotal = state.ngsReportBasis === 'total';

        const purchases = (state.ngsInvPurchaseData || []).filter(r => yearFilter === 'all' || r.year === yearFilter);
        const sales = (state.ngsInvSalesData || []).filter(r => yearFilter === 'all' || r.year === yearFilter);

        const bucketMap = new Map();

        function getKeyAndLabel(r) {
            if (granularity === 'yearly') {
                return { key: r.year, label: `${r.year}년`, shortLabel: `${r.year}년` };
            } else if (granularity === 'quarterly') {
                const parts = (r.quarter || '').split('-Q');
                return {
                    key: r.quarter,
                    label: `${parts[0]}년 ${parts[1]}분기`,
                    shortLabel: `${parts[0].slice(2)}.Q${parts[1]}`
                };
            } else {
                const parts = (r.month || '').split('-');
                return {
                    key: r.month,
                    label: `${parts[0]}년 ${parseInt(parts[1], 10)}월`,
                    shortLabel: `${parts[0].slice(2)}.${parts[1]}`
                };
            }
        }

        function ensureBucket(r) {
            const { key, label, shortLabel } = getKeyAndLabel(r);
            if (!key) return null;
            if (!bucketMap.has(key)) {
                bucketMap.set(key, {
                    key,
                    label,
                    shortLabel,
                    buyCount: 0,
                    buyQty: 0,
                    buyAmt: 0,
                    buySupply: 0,
                    buyTotal: 0,
                    soldCount: 0,
                    soldQty: 0,
                    soldAmt: 0,
                    soldSupply: 0,
                    soldTotal: 0,
                    estCogs: 0
                });
            }
            return bucketMap.get(key);
        }

        purchases.forEach(p => {
            const b = ensureBucket(p);
            if (!b) return;
            b.buyCount += 1;
            b.buyQty += p.qty || 0;
            b.buySupply += p.supplyAmount || 0;
            b.buyTotal += p.totalAmount || 0;
            b.buyAmt += isTotal ? (p.totalAmount || 0) : (p.supplyAmount || 0);
        });

        sales.forEach(s => {
            const b = ensureBucket(s);
            if (!b) return;
            b.soldCount += 1;
            b.soldQty += s.qty || 0;
            b.soldSupply += s.supplyAmount || 0;
            b.soldTotal += s.totalAmount || 0;
            b.soldAmt += isTotal ? (s.totalAmount || 0) : (s.supplyAmount || 0);
            const c = avgCostMap.get((s.code || '미지정').trim());
            const unitCost = c ? (isTotal ? c.total : c.supply) : 0;
            b.estCogs += Math.round((s.qty || 0) * unitCost);
        });

        const rows = Array.from(bucketMap.values()).sort((a, b) => a.key.localeCompare(b.key));
        rows.forEach(r => {
            r.grossProfit = r.soldAmt - r.estCogs;
            r.marginRate = r.soldAmt > 0 ? (r.grossProfit / r.soldAmt) * 100 : 0;
            r.cashDiff = r.soldAmt - r.buyAmt;
        });
        return rows;
    }

    function renderNgsReport(avgCostMap) {
        const rows = buildNgsPeriodRows(avgCostMap);
        const granularityLabel = state.ngsReportGranularity === 'yearly' ? '연도별' : (state.ngsReportGranularity === 'quarterly' ? '분기별' : '월별');
        const yearLabel = state.ngsReportYear === 'all' ? '전체 기간' : `${state.ngsReportYear}년`;
        const basisLabel = state.ngsReportBasis === 'total' ? '합계(VAT포함)' : '공급가액';

        const subtitleEl = document.getElementById('ngs-inv-report-subtitle');
        if (subtitleEl) {
            subtitleEl.textContent = `${yearLabel} ${granularityLabel} 결산 보고서 · 기준: ${basisLabel} (추정 판매원가 = 품목별 평균매입단가 × 판매수량)`;
        }

        // Chart (chronological ascending)
        renderNgsReportChart(rows);

        // Table (newest first for easy reading)
        const tbody = document.getElementById('ngs-inv-report-tbody');
        const tfoot = document.getElementById('ngs-inv-report-tfoot');
        const footer = document.getElementById('ngs-inv-report-footer');
        if (!tbody) return;

        if (rows.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center" style="padding:28px; color:var(--text-tertiary);">해당 기간의 매입/판매 결산 데이터가 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '';
            return;
        }

        const displayRows = [...rows].reverse();
        tbody.innerHTML = displayRows.map(r => {
            const gpCls = r.grossProfit >= 0 ? 'profit-positive' : 'profit-negative';
            const cashCls = r.cashDiff >= 0 ? 'profit-positive' : 'profit-negative';
            const marginText = r.soldAmt > 0 ? `${r.marginRate.toFixed(1)}%` : '-';
            return `
                <tr>
                    <td style="font-weight:700; color:var(--text-primary);">${r.label}</td>
                    <td class="text-center">${r.buyCount}건 / ${r.buyQty.toLocaleString()}개</td>
                    <td class="text-right amount">${r.buyAmt.toLocaleString()}원</td>
                    <td class="text-center">${r.soldCount}건 / ${r.soldQty.toLocaleString()}개</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${r.soldAmt.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--text-secondary);">${r.estCogs.toLocaleString()}원</td>
                    <td class="text-right amount ${gpCls}" style="font-weight:700;">${r.grossProfit >= 0 ? '' : '-'}${Math.abs(r.grossProfit).toLocaleString()}원</td>
                    <td class="text-right amount ${gpCls}">${marginText}</td>
                    <td class="text-right amount ${cashCls}">${r.cashDiff >= 0 ? '+' : '-'}${Math.abs(r.cashDiff).toLocaleString()}원</td>
                </tr>
            `;
        }).join('');

        const totBuyCount = rows.reduce((s, r) => s + r.buyCount, 0);
        const totBuyQty = rows.reduce((s, r) => s + r.buyQty, 0);
        const totBuyAmt = rows.reduce((s, r) => s + r.buyAmt, 0);
        const totSoldCount = rows.reduce((s, r) => s + r.soldCount, 0);
        const totSoldQty = rows.reduce((s, r) => s + r.soldQty, 0);
        const totSoldAmt = rows.reduce((s, r) => s + r.soldAmt, 0);
        const totEstCogs = rows.reduce((s, r) => s + r.estCogs, 0);
        const totGrossProfit = totSoldAmt - totEstCogs;
        const totMargin = totSoldAmt > 0 ? ((totGrossProfit / totSoldAmt) * 100).toFixed(1) + '%' : '-';
        const totCashDiff = totSoldAmt - totBuyAmt;
        const totGpCls = totGrossProfit >= 0 ? 'profit-positive' : 'profit-negative';
        const totCashCls = totCashDiff >= 0 ? 'profit-positive' : 'profit-negative';

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td style="font-weight:800;">합계 (${rows.length}개 기간)</td>
                    <td class="text-center" style="font-weight:800;">${totBuyCount}건 / ${totBuyQty.toLocaleString()}개</td>
                    <td class="text-right amount" style="font-weight:800;">${totBuyAmt.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:800;">${totSoldCount}건 / ${totSoldQty.toLocaleString()}개</td>
                    <td class="text-right amount" style="font-weight:800; color:var(--accent-indigo);">${totSoldAmt.toLocaleString()}원</td>
                    <td class="text-right amount" style="font-weight:800;">${totEstCogs.toLocaleString()}원</td>
                    <td class="text-right amount ${totGpCls}" style="font-weight:800;">${totGrossProfit >= 0 ? '' : '-'}${Math.abs(totGrossProfit).toLocaleString()}원</td>
                    <td class="text-right amount ${totGpCls}" style="font-weight:800;">${totMargin}</td>
                    <td class="text-right amount ${totCashCls}" style="font-weight:800;">${totCashDiff >= 0 ? '+' : '-'}${Math.abs(totCashDiff).toLocaleString()}원</td>
                </tr>
            `;
        }

        if (footer) {
            footer.innerHTML = `
                <span>💡 추정 판매원가는 품목코드별 평균매입단가 × 판매수량 기준이며, 매입 기록이 없는 품목은 원가 0원으로 계산됩니다.</span>
                <span>기간 수지(B-A) = 해당 기간 판매 매출액 - 해당 기간 선매입 포함 매입액</span>
            `;
        }
    }

    function renderNgsReportChart(rows) {
        const canvasId = 'ngs-inv-report-chart';
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        if (state.charts[canvasId]) {
            state.charts[canvasId].destroy();
        }

        if (!rows || rows.length === 0) return;

        state.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: rows.map(r => r.shortLabel),
                datasets: [
                    {
                        label: '매입액',
                        data: rows.map(r => r.buyAmt),
                        backgroundColor: 'rgba(244, 63, 94, 0.65)',
                        borderColor: '#f43f5e',
                        borderWidth: 1,
                        borderRadius: 5,
                        maxBarThickness: 36,
                        order: 2
                    },
                    {
                        label: '판매 매출액',
                        data: rows.map(r => r.soldAmt),
                        backgroundColor: 'rgba(99, 102, 241, 0.8)',
                        borderColor: '#6366f1',
                        borderWidth: 1,
                        borderRadius: 5,
                        maxBarThickness: 36,
                        order: 2
                    },
                    {
                        label: '추정 매출총이익',
                        data: rows.map(r => r.grossProfit),
                        type: 'line',
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.14)',
                        borderWidth: 2.5,
                        pointBackgroundColor: '#ffffff',
                        pointBorderColor: '#10b981',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.25,
                        fill: false,
                        order: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'top',
                        align: 'end',
                        labels: {
                            usePointStyle: true,
                            padding: 16,
                            font: { size: 12, weight: '600' },
                            color: '#5c564a'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        titleFont: { size: 12, weight: 'bold' },
                        bodyFont: { size: 12 },
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            title: items => {
                                const idx = items[0].dataIndex;
                                return rows[idx] ? rows[idx].label : '';
                            },
                            label: context => {
                                const val = context.raw || 0;
                                return ` ${context.dataset.label}: ${val.toLocaleString()}원`;
                            },
                            afterBody: items => {
                                const idx = items[0].dataIndex;
                                const r = rows[idx];
                                if (!r) return [];
                                const lines = [];
                                if (r.soldAmt > 0) {
                                    lines.push(` 마진율: ${r.marginRate.toFixed(1)}%`);
                                }
                                lines.push(` 기간 수지(판매-매입): ${r.cashDiff >= 0 ? '+' : '-'}${Math.abs(r.cashDiff).toLocaleString()}원`);
                                return lines;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#5c564a',
                            font: { size: 11, weight: '600' }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0, 0, 0, 0.06)' },
                        ticks: {
                            color: '#8a8278',
                            font: { size: 11 },
                            callback: val => formatShortCurrency(val)
                        }
                    }
                }
            }
        });
    }

    function renderNgsStockTable(skuSummary, searchTerm = '') {
        const tbody = document.getElementById('ngs-inv-stock-tbody');
        const tfoot = document.getElementById('ngs-inv-stock-tfoot');
        const footer = document.getElementById('ngs-inv-stock-footer');
        const alertBox = document.getElementById('ngs-inv-stock-alert');
        if (!tbody) return;

        const isTotal = state.ngsReportBasis === 'total';
        const statusFilter = state.ngsStockStatusFilter || 'all';
        const q = (searchTerm || '').trim().toLowerCase();

        // Check negative stock items across all SKUs for warning banner
        const negItems = skuSummary.filter(i => i.stockQty < 0);
        if (alertBox) {
            if (negItems.length > 0) {
                const descList = negItems.map(i => `<strong>${escapeHtmlNgs(i.code)}</strong> (${i.stockQty.toLocaleString()}개)`).join(', ');
                alertBox.innerHTML = `
                    <span style="font-size:1.1rem; line-height:1;">⚠️</span>
                    <div>
                        <strong>매입 대비 판매 초과(음수 재고) 품목 감지:</strong> ${descList}<br>
                        매입 내역에 다른 품목코드로 등록되었거나(예: <code>STLS-1250</code> 100개 매입) 미등록 매입 건이 있을 수 있습니다. 아래 품목별 현황에서 수량을 확인해 주세요.
                    </div>
                `;
                alertBox.style.display = 'flex';
            } else {
                alertBox.style.display = 'none';
            }
        }

        const filtered = skuSummary.filter(item => {
            if (statusFilter === 'in-stock' && item.stockQty <= 5) return false;
            if (statusFilter === 'low' && !(item.stockQty > 0 && item.stockQty <= 5)) return false;
            if (statusFilter === 'out' && item.stockQty > 0) return false;
            if (q) {
                return (item.code && item.code.toLowerCase().includes(q)) ||
                       (item.name && item.name.toLowerCase().includes(q));
            }
            return true;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="11" class="text-center" style="padding:28px; color:var(--text-tertiary);">조건에 맞는 재고 품목이 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '<span>0개 품목 조회됨</span>';
            return;
        }

        let sumBuyQty = 0, sumBuyAmt = 0, sumSoldQty = 0, sumSoldAmt = 0, sumStockQty = 0, sumStockVal = 0;

        tbody.innerHTML = filtered.map(c => {
            const buyAmt = isTotal ? c.buyTotal : c.buySupply;
            const avgBuy = Math.round(isTotal ? c.avgBuyTotal : c.avgBuySupply);
            const soldAmt = isTotal ? c.soldTotal : c.soldSupply;
            const avgSold = Math.round(isTotal ? c.avgSoldTotal : c.avgSoldSupply);
            const stockVal = isTotal ? c.stockValueTotal : c.stockValueSupply;

            sumBuyQty += c.buyQty;
            sumBuyAmt += buyAmt;
            sumSoldQty += c.soldQty;
            sumSoldAmt += soldAmt;
            sumStockQty += c.stockQty;
            sumStockVal += stockVal;

            let statusHTML = '';
            let stockColor = 'var(--text-primary)';
            if (c.stockQty < 0) {
                statusHTML = '<span class="tag danger">매입확인필요</span>';
                stockColor = 'var(--accent-rose)';
            } else if (c.stockQty === 0) {
                statusHTML = '<span class="tag correction">품절</span>';
                stockColor = 'var(--accent-rose)';
            } else if (c.stockQty <= 5) {
                statusHTML = '<span class="tag warning">재고 부족</span>';
                stockColor = '#b45309';
            } else {
                statusHTML = '<span class="tag success">보유중</span>';
                stockColor = 'var(--accent-emerald)';
            }

            const soldRateStr = c.buyQty > 0 ? `${c.soldRate.toFixed(1)}%` : (c.soldQty > 0 ? '매입없음' : '0.0%');

            return `
                <tr>
                    <td style="font-family:monospace; font-weight:700; font-size:0.82rem; color:var(--accent-indigo);">${escapeHtmlNgs(c.code)}</td>
                    <td style="max-width:260px; overflow:hidden; text-overflow:ellipsis;" title="${escapeHtmlNgs(c.name)}">${escapeHtmlNgs(c.name)}</td>
                    <td class="text-center" style="font-weight:600;">${c.buyQty.toLocaleString()}개</td>
                    <td class="text-right amount">${avgBuy > 0 ? avgBuy.toLocaleString() + '원' : '-'}</td>
                    <td class="text-right amount">${buyAmt.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:600; color:var(--accent-indigo);">${c.soldQty.toLocaleString()}개<br><span style="font-size:0.72rem; color:var(--text-tertiary);">(${soldRateStr})</span></td>
                    <td class="text-right amount">${avgSold > 0 ? avgSold.toLocaleString() + '원' : '-'}</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${soldAmt.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:800; color:${stockColor};">${c.stockQty.toLocaleString()}개</td>
                    <td class="text-right amount" style="font-weight:700;">${stockVal.toLocaleString()}원</td>
                    <td class="text-center">${statusHTML}</td>
                </tr>
            `;
        }).join('');

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td colspan="2" class="text-center" style="font-weight:800;">합계 (${filtered.length}종)</td>
                    <td class="text-center" style="font-weight:800;">${sumBuyQty.toLocaleString()}개</td>
                    <td class="text-right">-</td>
                    <td class="text-right amount" style="font-weight:800;">${sumBuyAmt.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:800; color:var(--accent-indigo);">${sumSoldQty.toLocaleString()}개</td>
                    <td class="text-right">-</td>
                    <td class="text-right amount" style="font-weight:800; color:var(--accent-indigo);">${sumSoldAmt.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:800;">${sumStockQty.toLocaleString()}개</td>
                    <td class="text-right amount" style="font-weight:800; color:var(--accent-emerald);">${sumStockVal.toLocaleString()}원</td>
                    <td class="text-center">-</td>
                </tr>
            `;
        }

        if (footer) {
            const basisLabel = isTotal ? '합계(VAT포함)' : '공급가액';
            footer.innerHTML = `
                <span>총 ${filtered.length}개 품목 (전체 누적 재고 기준 · 금액 표시: ${basisLabel})</span>
                <span class="table-footer-total" style="display:flex; gap:8px 16px; flex-wrap:wrap; align-items:center;">
                    <span>매입수량: <strong>${sumBuyQty.toLocaleString()}개</strong></span>
                    <span>매입금액: <strong>${formatFullCurrency(sumBuyAmt)}</strong></span>
                    <span>판매수량: <strong style="color:var(--accent-indigo);">${sumSoldQty.toLocaleString()}개</strong></span>
                    <span>판매금액: <strong style="color:var(--accent-indigo);">${formatFullCurrency(sumSoldAmt)}</strong></span>
                    <span>잔여수량: <strong>${sumStockQty.toLocaleString()}개</strong></span>
                    <span>재고 평가액: <strong style="color:var(--accent-emerald);">${formatFullCurrency(sumStockVal)}</strong></span>
                </span>
            `;
        }
    }

    function renderNgsSalesList(searchTerm = '') {
        const data = getNgsFilteredRecords(state.ngsInvSalesData, true);
        const q = (searchTerm || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const tbody = document.getElementById('ngs-inv-sales-tbody');
        const tfoot = document.getElementById('ngs-inv-sales-tfoot');
        const footer = document.getElementById('ngs-inv-sales-footer');
        if (!tbody) return;

        const salesWrapper = tbody.closest('.table-wrapper');
        if (salesWrapper) salesWrapper.scrollTop = 0;

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center" style="padding:24px; color:var(--text-tertiary);">조회된 판매 내역이 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '<span>0건 조회됨</span>';
            return;
        }

        const totalQty = filtered.reduce((s, r) => s + (r.qty || 0), 0);
        const totalSupply = filtered.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const totalTax = filtered.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const totalAmount = filtered.reduce((s, r) => s + (r.totalAmount || 0), 0);

        tbody.innerHTML = filtered.map(r => {
            const origIdx = state.ngsInvSalesData.indexOf(r);
            return `
                <tr data-type="ngs-inv-sales" data-idx="${origIdx}">
                    <td>${escapeHtmlNgs(r.dateNo)}</td>
                    <td style="font-weight:600; color:var(--text-primary);">${escapeHtmlNgs(r.buyer || '-')}</td>
                    <td style="font-family:monospace; font-size:0.82rem; color:var(--accent-indigo);">${escapeHtmlNgs(r.code || '-')}</td>
                    <td style="max-width:240px; overflow:hidden; text-overflow:ellipsis;" title="${escapeHtmlNgs(r.name)}">${escapeHtmlNgs(r.name || '-')}</td>
                    <td class="text-center" style="font-weight:600;">${(r.qty || 0).toLocaleString()}</td>
                    <td class="text-right amount">${(r.unitPrice || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.supplyAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.taxAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${(r.totalAmount || 0).toLocaleString()}원</td>
                </tr>
            `;
        }).join('');

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td colspan="4" class="text-center">합계 (${filtered.length}건)</td>
                    <td class="text-center">${totalQty.toLocaleString()}개</td>
                    <td class="text-right">-</td>
                    <td class="text-right amount">${totalSupply.toLocaleString()}원</td>
                    <td class="text-right amount">${totalTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${totalAmount.toLocaleString()}원</td>
                </tr>
            `;
        }

        if (footer) {
            footer.innerHTML = `
                <span>${filtered.length}건 조회됨 (총 수량: ${totalQty.toLocaleString()}개)</span>
                <span class="table-footer-total" style="display:flex; gap:18px; flex-wrap:wrap; align-items:center;">
                    <span>공급가액: <strong>${formatFullCurrency(totalSupply)}</strong></span>
                    <span>부가세: <strong>${formatFullCurrency(totalTax)}</strong></span>
                    <span>합계금액: <strong style="color:var(--accent-indigo);">${formatFullCurrency(totalAmount)}</strong></span>
                </span>
            `;
        }
    }

    function renderNgsPurchaseList(searchTerm = '') {
        const data = getNgsFilteredRecords(state.ngsInvPurchaseData, true);
        const q = (searchTerm || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.supplier && r.supplier.toLowerCase().includes(q)) ||
                (r.client && r.client.toLowerCase().includes(q)) ||
                (r.spec && r.spec.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const tbody = document.getElementById('ngs-inv-purchase-tbody');
        const tfoot = document.getElementById('ngs-inv-purchase-tfoot');
        const footer = document.getElementById('ngs-inv-purchase-footer');
        if (!tbody) return;

        const purchaseWrapper = tbody.closest('.table-wrapper');
        if (purchaseWrapper) purchaseWrapper.scrollTop = 0;

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="11" class="text-center" style="padding:24px; color:var(--text-tertiary);">조회된 매입 내역이 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '<span>0건 조회됨</span>';
            return;
        }

        const totalQty = filtered.reduce((s, r) => s + (r.qty || 0), 0);
        const totalSupply = filtered.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const totalTax = filtered.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const totalAmount = filtered.reduce((s, r) => s + (r.totalAmount || 0), 0);

        tbody.innerHTML = filtered.map(r => {
            const origIdx = state.ngsInvPurchaseData.indexOf(r);
            return `
                <tr data-type="ngs-inv-purchase" data-idx="${origIdx}">
                    <td>${escapeHtmlNgs(r.dateNo)}</td>
                    <td style="font-weight:600; color:var(--text-primary);">${escapeHtmlNgs(r.supplier || '-')}</td>
                    <td>${escapeHtmlNgs(r.client || '-')}</td>
                    <td>${escapeHtmlNgs(r.spec || '-')}</td>
                    <td style="font-family:monospace; font-size:0.82rem; color:var(--accent-indigo);">${escapeHtmlNgs(r.code || '-')}</td>
                    <td style="max-width:220px; overflow:hidden; text-overflow:ellipsis;" title="${escapeHtmlNgs(r.name)}">${escapeHtmlNgs(r.name || '-')}</td>
                    <td class="text-center" style="font-weight:600;">${(r.qty || 0).toLocaleString()}</td>
                    <td class="text-right amount">${(r.unitPrice || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.supplyAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.taxAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--text-primary);">${(r.totalAmount || 0).toLocaleString()}원</td>
                </tr>
            `;
        }).join('');

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td colspan="6" class="text-center">합계 (${filtered.length}건)</td>
                    <td class="text-center">${totalQty.toLocaleString()}개</td>
                    <td class="text-right">-</td>
                    <td class="text-right amount">${totalSupply.toLocaleString()}원</td>
                    <td class="text-right amount">${totalTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${totalAmount.toLocaleString()}원</td>
                </tr>
            `;
        }

        if (footer) {
            footer.innerHTML = `
                <span>${filtered.length}건 조회됨 (총 수량: ${totalQty.toLocaleString()}개)</span>
                <span class="table-footer-total" style="display:flex; gap:18px; flex-wrap:wrap; align-items:center;">
                    <span>공급가액: <strong>${formatFullCurrency(totalSupply)}</strong></span>
                    <span>부가세: <strong>${formatFullCurrency(totalTax)}</strong></span>
                    <span>합계금액: <strong style="color:var(--accent-indigo);">${formatFullCurrency(totalAmount)}</strong></span>
                </span>
            `;
        }
    }

    // ===== TWIST 결산 렌더링 =====
    function getTwistFilteredRecords(records, applyYearFilter = true) {
        let list = records || [];
        if (applyYearFilter && state.twistReportYear && state.twistReportYear !== 'all') {
            list = list.filter(r => r.year === state.twistReportYear);
        }
        if (state.currentPeriod === 'yearly' && state.selectedSubPeriod) {
            list = list.filter(r => r.year === state.selectedSubPeriod);
        } else if (state.currentPeriod === 'monthly' && state.selectedSubPeriod) {
            list = list.filter(r => r.month === state.selectedSubPeriod);
        } else if (state.currentPeriod === 'quarterly' && state.selectedSubPeriod) {
            list = list.filter(r => r.quarter === state.selectedSubPeriod);
        }
        return list;
    }

    function populateTwistYearFilter() {
        const select = document.getElementById('twist-report-year-filter');
        if (!select) return;

        const years = new Set();
        (state.twistPurchaseData || []).forEach(r => { if (r.year) years.add(r.year); });
        (state.twistSalesData || []).forEach(r => { if (r.year) years.add(r.year); });
        const sortedYears = [...years].sort().reverse();

        const currentVal = state.twistReportYear || 'all';
        let optionsHtml = '<option value="all">전체 연도</option>';
        sortedYears.forEach(y => {
            optionsHtml += `<option value="${y}" ${currentVal === y ? 'selected' : ''}>${y}년</option>`;
        });
        select.innerHTML = optionsHtml;
    }

    function renderTwistSettlementView() {
        populateTwistYearFilter();

        document.querySelectorAll('#twist-report-period-tabs .filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.twistGranularity === state.twistReportGranularity);
        });
        document.querySelectorAll('#twist-report-basis-tabs .filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.twistBasis === state.twistReportBasis);
        });

        renderTwistSummaryCards();
        renderTwistReport();
        renderTwistBuyerTable((document.getElementById('twist-buyer-search') || {}).value || '');
        renderTwistSalesList((document.getElementById('twist-sales-search') || {}).value || '');
        renderTwistPurchaseList((document.getElementById('twist-purchase-search') || {}).value || '');
    }

    function renderTwistSummaryCards() {
        const container = document.getElementById('twist-summary-cards');
        if (!container) return;

        const isTotal = state.twistReportBasis === 'total';
        const basisLabel = isTotal ? '합계(VAT포함)' : '공급가액';

        const purchases = getTwistFilteredRecords(state.twistPurchaseData, true);
        const sales = getTwistFilteredRecords(state.twistSalesData, true);

        const buySupply = purchases.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const buyTax = purchases.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const buyTotal = purchases.reduce((s, r) => s + (r.totalAmount || 0), 0);

        const soldSupply = sales.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const soldTax = sales.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const soldTotal = sales.reduce((s, r) => s + (r.totalAmount || 0), 0);

        const buyAmt = isTotal ? buyTotal : buySupply;
        const soldAmt = isTotal ? soldTotal : soldSupply;
        const profit = soldAmt - buyAmt;
        const marginRate = soldAmt > 0 ? ((profit / soldAmt) * 100).toFixed(1) : '0.0';

        const uniqueBuyers = new Set(sales.map(r => (r.buyer || '').trim()).filter(Boolean)).size;
        const avgSalePerOrder = sales.length > 0 ? Math.round(soldAmt / sales.length) : 0;

        let scopeLabel = '전체 기간';
        if (state.currentPeriod === 'yearly' && state.selectedSubPeriod) {
            scopeLabel = getYearLabel(state.selectedSubPeriod);
        } else if (state.currentPeriod === 'monthly' && state.selectedSubPeriod) {
            scopeLabel = getMonthLabel(state.selectedSubPeriod);
        } else if (state.currentPeriod === 'quarterly' && state.selectedSubPeriod) {
            scopeLabel = getQuarterLabel(state.selectedSubPeriod);
        } else if (state.twistReportYear && state.twistReportYear !== 'all') {
            scopeLabel = `${state.twistReportYear}년`;
        }

        container.innerHTML = [
            createSummaryCard(
                'indigo',
                ICONS.purchase,
                `총 매입액 (${scopeLabel} · ${basisLabel})`,
                formatCurrency(buyAmt),
                `공급가 ${formatCurrency(buySupply)} · 세액 ${formatCurrency(buyTax)} · ${purchases.length.toLocaleString()}건`
            ),
            createSummaryCard(
                'blue',
                ICONS.sales,
                `총 판매 매출 (${scopeLabel} · ${basisLabel})`,
                formatCurrency(soldAmt),
                `공급가 ${formatCurrency(soldSupply)} · 세액 ${formatCurrency(soldTax)} · ${sales.length.toLocaleString()}건`
            ),
            createSummaryCard(
                profit >= 0 ? 'emerald' : 'rose',
                ICONS.profit,
                `매출이익 / 수지 (${scopeLabel})`,
                (profit >= 0 ? '' : '-') + formatCurrency(Math.abs(profit)),
                `마진율 ${marginRate}% · 판매(${sales.length}건) - 매입(${purchases.length}건)`
            ),
            createSummaryCard(
                'amber',
                ICONS.count,
                `거래처 · 평균 판매단가 (${scopeLabel})`,
                `${uniqueBuyers.toLocaleString()}개처`,
                `건당 평균 매출 ${formatCurrency(avgSalePerOrder)} · 총 ${sales.length.toLocaleString()}건`
            )
        ].join('');
    }

    function buildTwistPeriodRows() {
        const granularity = state.twistReportGranularity || 'yearly';
        const yearFilter = state.twistReportYear || 'all';
        const isTotal = state.twistReportBasis === 'total';

        const purchases = (state.twistPurchaseData || []).filter(r => yearFilter === 'all' || r.year === yearFilter);
        const sales = (state.twistSalesData || []).filter(r => yearFilter === 'all' || r.year === yearFilter);

        const bucketMap = new Map();

        function getKeyAndLabel(r) {
            if (granularity === 'yearly') {
                return { key: r.year, label: `${r.year}년`, shortLabel: `${r.year}년` };
            } else if (granularity === 'quarterly') {
                const parts = (r.quarter || '').split('-Q');
                return {
                    key: r.quarter,
                    label: `${parts[0]}년 ${parts[1]}분기`,
                    shortLabel: `${parts[0].slice(2)}.Q${parts[1]}`
                };
            } else {
                const parts = (r.month || '').split('-');
                return {
                    key: r.month,
                    label: `${parts[0]}년 ${parseInt(parts[1], 10)}월`,
                    shortLabel: `${parts[0].slice(2)}.${parts[1]}`
                };
            }
        }

        function ensureBucket(r) {
            const { key, label, shortLabel } = getKeyAndLabel(r);
            if (!key) return null;
            if (!bucketMap.has(key)) {
                bucketMap.set(key, {
                    key,
                    label,
                    shortLabel,
                    buyCount: 0,
                    buyAmt: 0,
                    buySupply: 0,
                    buyTax: 0,
                    buyTotal: 0,
                    soldCount: 0,
                    soldAmt: 0,
                    soldSupply: 0,
                    soldTax: 0,
                    soldTotal: 0
                });
            }
            return bucketMap.get(key);
        }

        purchases.forEach(p => {
            const b = ensureBucket(p);
            if (!b) return;
            b.buyCount += 1;
            b.buySupply += p.supplyAmount || 0;
            b.buyTax += p.taxAmount || 0;
            b.buyTotal += p.totalAmount || 0;
            b.buyAmt += isTotal ? (p.totalAmount || 0) : (p.supplyAmount || 0);
        });

        sales.forEach(s => {
            const b = ensureBucket(s);
            if (!b) return;
            b.soldCount += 1;
            b.soldSupply += s.supplyAmount || 0;
            b.soldTax += s.taxAmount || 0;
            b.soldTotal += s.totalAmount || 0;
            b.soldAmt += isTotal ? (s.totalAmount || 0) : (s.supplyAmount || 0);
        });

        const rows = Array.from(bucketMap.values()).sort((a, b) => a.key.localeCompare(b.key));
        rows.forEach(r => {
            r.profit = r.soldAmt - r.buyAmt;
            r.marginRate = r.soldAmt > 0 ? (r.profit / r.soldAmt) * 100 : 0;
        });
        return rows;
    }

    function renderTwistReport() {
        const rows = buildTwistPeriodRows();
        const granularityLabel = state.twistReportGranularity === 'yearly' ? '연도별' : (state.twistReportGranularity === 'quarterly' ? '분기별' : '월별');
        const yearLabel = state.twistReportYear === 'all' ? '전체 기간' : `${state.twistReportYear}년`;
        const basisLabel = state.twistReportBasis === 'total' ? '합계(VAT포함)' : '공급가액';

        const subtitleEl = document.getElementById('twist-report-subtitle');
        if (subtitleEl) {
            subtitleEl.textContent = `${yearLabel} ${granularityLabel} TWIST 결산 보고서 · 차트/이익 기준: ${basisLabel} (매입 합계는 VAT 포함 금액으로 공급가액·부가세 자동 분리)`;
        }
        const profitTh = document.getElementById('twist-report-profit-th');
        if (profitTh) {
            profitTh.textContent = state.twistReportBasis === 'total' ? '매출이익 (VAT포함 기준)' : '매출이익 (공급가 기준)';
        }

        renderTwistReportChart(rows);

        const tbody = document.getElementById('twist-report-tbody');
        const tfoot = document.getElementById('twist-report-tfoot');
        const footer = document.getElementById('twist-report-footer');
        if (!tbody) return;

        if (rows.length === 0) {
            tbody.innerHTML = '<tr><td colspan="12" class="text-center" style="padding:28px; color:var(--text-tertiary);">해당 기간의 TWIST 매입/판매 결산 데이터가 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '';
            return;
        }

        const displayRows = [...rows].reverse();
        tbody.innerHTML = displayRows.map(r => {
            const profitCls = r.profit >= 0 ? 'profit-positive' : 'profit-negative';
            const marginText = r.soldAmt > 0 ? `${r.marginRate.toFixed(1)}%` : '-';
            let statusBadge = '<span class="badge badge-info">보합</span>';
            if (r.profit > 0) statusBadge = '<span class="badge badge-success">흑자</span>';
            else if (r.profit < 0) statusBadge = '<span class="badge badge-danger">적자(선매입)</span>';
            return `
                <tr>
                    <td style="font-weight:700; color:var(--text-primary);">${r.label}</td>
                    <td class="text-center">${r.buyCount.toLocaleString()}건</td>
                    <td class="text-right amount">${r.buySupply.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--text-secondary);">${r.buyTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="font-weight:600;">${r.buyTotal.toLocaleString()}원</td>
                    <td class="text-center">${r.soldCount.toLocaleString()}건</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${r.soldSupply.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--text-secondary);">${r.soldTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo); font-weight:600;">${r.soldTotal.toLocaleString()}원</td>
                    <td class="text-right amount ${profitCls}" style="font-weight:700;">${r.profit >= 0 ? '+' : '-'}${Math.abs(r.profit).toLocaleString()}원</td>
                    <td class="text-right amount ${profitCls}">${marginText}</td>
                    <td class="text-center">${statusBadge}</td>
                </tr>
            `;
        }).join('');

        const totBuyCount = rows.reduce((s, r) => s + r.buyCount, 0);
        const totBuySupply = rows.reduce((s, r) => s + r.buySupply, 0);
        const totBuyTax = rows.reduce((s, r) => s + r.buyTax, 0);
        const totBuyTotal = rows.reduce((s, r) => s + r.buyTotal, 0);
        const totBuyAmt = rows.reduce((s, r) => s + r.buyAmt, 0);
        const totSoldCount = rows.reduce((s, r) => s + r.soldCount, 0);
        const totSoldSupply = rows.reduce((s, r) => s + r.soldSupply, 0);
        const totSoldTax = rows.reduce((s, r) => s + r.soldTax, 0);
        const totSoldTotal = rows.reduce((s, r) => s + r.soldTotal, 0);
        const totSoldAmt = rows.reduce((s, r) => s + r.soldAmt, 0);
        const totProfit = totSoldAmt - totBuyAmt;
        const totMargin = totSoldAmt > 0 ? ((totProfit / totSoldAmt) * 100).toFixed(1) + '%' : '-';
        const totProfitCls = totProfit >= 0 ? 'profit-positive' : 'profit-negative';
        const totBadge = totProfit >= 0 ? '<span class="badge badge-success">흑자</span>' : '<span class="badge badge-danger">적자</span>';

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td style="font-weight:800;">합계 (${rows.length}개 기간)</td>
                    <td class="text-center" style="font-weight:800;">${totBuyCount.toLocaleString()}건</td>
                    <td class="text-right amount" style="font-weight:800;">${totBuySupply.toLocaleString()}원</td>
                    <td class="text-right amount" style="font-weight:800;">${totBuyTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="font-weight:800;">${totBuyTotal.toLocaleString()}원</td>
                    <td class="text-center" style="font-weight:800;">${totSoldCount.toLocaleString()}건</td>
                    <td class="text-right amount" style="font-weight:800; color:var(--accent-indigo);">${totSoldSupply.toLocaleString()}원</td>
                    <td class="text-right amount" style="font-weight:800;">${totSoldTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="font-weight:800; color:var(--accent-indigo);">${totSoldTotal.toLocaleString()}원</td>
                    <td class="text-right amount ${totProfitCls}" style="font-weight:800;">${totProfit >= 0 ? '+' : '-'}${Math.abs(totProfit).toLocaleString()}원</td>
                    <td class="text-right amount ${totProfitCls}" style="font-weight:800;">${totMargin}</td>
                    <td class="text-center">${totBadge}</td>
                </tr>
            `;
        }

        if (footer) {
            footer.innerHTML = `
                <span>💡 매입현황 합계는 VAT 포함 금액으로, 공급가액(합계 ÷ 1.1) 및 부가세(합계 - 공급가액)를 자동 산출하여 표시합니다.</span>
                <span>매출이익(${basisLabel}) = 판매액 - 매입액 · 마진율 = 매출이익 ÷ 판매액</span>
            `;
        }
    }

    function renderTwistReportChart(rows) {
        const canvasId = 'twist-report-chart';
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        if (state.charts[canvasId]) {
            state.charts[canvasId].destroy();
        }
        if (!rows || rows.length === 0) return;

        state.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: rows.map(r => r.shortLabel),
                datasets: [
                    {
                        label: '매입액',
                        data: rows.map(r => r.buyAmt),
                        backgroundColor: 'rgba(244, 63, 94, 0.65)',
                        borderColor: '#f43f5e',
                        borderWidth: 1,
                        borderRadius: 5,
                        maxBarThickness: 36,
                        order: 2
                    },
                    {
                        label: '판매 매출액',
                        data: rows.map(r => r.soldAmt),
                        backgroundColor: 'rgba(99, 102, 241, 0.8)',
                        borderColor: '#6366f1',
                        borderWidth: 1,
                        borderRadius: 5,
                        maxBarThickness: 36,
                        order: 2
                    },
                    {
                        label: '매출이익 (판매-매입)',
                        data: rows.map(r => r.profit),
                        type: 'line',
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.14)',
                        borderWidth: 2.5,
                        pointBackgroundColor: '#ffffff',
                        pointBorderColor: '#10b981',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.25,
                        fill: false,
                        order: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'top',
                        align: 'end',
                        labels: {
                            usePointStyle: true,
                            padding: 16,
                            font: { size: 12, weight: '600' },
                            color: '#5c564a'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        titleFont: { size: 12, weight: 'bold' },
                        bodyFont: { size: 12 },
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            title: items => {
                                const idx = items[0].dataIndex;
                                return rows[idx] ? rows[idx].label : '';
                            },
                            label: context => {
                                const val = context.raw || 0;
                                return ` ${context.dataset.label}: ${val.toLocaleString()}원`;
                            },
                            afterBody: items => {
                                const idx = items[0].dataIndex;
                                const r = rows[idx];
                                if (!r) return [];
                                const lines = [];
                                if (r.soldAmt > 0) {
                                    lines.push(` 마진율: ${r.marginRate.toFixed(1)}%`);
                                }
                                lines.push(` 거래 건수: 매입 ${r.buyCount}건 / 판매 ${r.soldCount}건`);
                                return lines;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#5c564a',
                            font: { size: 11, weight: '600' }
                        }
                    },
                    y: {
                        grid: { color: 'rgba(0, 0, 0, 0.06)' },
                        ticks: {
                            color: '#8a8278',
                            font: { size: 11 },
                            callback: val => formatShortCurrency(val)
                        }
                    }
                }
            }
        });
    }

    function buildTwistBuyerSummary() {
        const sales = getTwistFilteredRecords(state.twistSalesData, true);
        const map = new Map();
        sales.forEach(s => {
            const buyer = (s.buyer || '미지정').trim();
            if (!map.has(buyer)) {
                map.set(buyer, { buyer, count: 0, supply: 0, tax: 0, total: 0 });
            }
            const entry = map.get(buyer);
            entry.count += 1;
            entry.supply += s.supplyAmount || 0;
            entry.tax += s.taxAmount || 0;
            entry.total += s.totalAmount || 0;
        });
        const list = Array.from(map.values()).sort((a, b) => b.supply - a.supply);
        const grandSupply = list.reduce((sum, x) => sum + x.supply, 0);
        list.forEach(item => {
            item.share = grandSupply > 0 ? (item.supply / grandSupply) * 100 : 0;
        });
        return list;
    }

    function renderTwistBuyerTable(searchTerm = '') {
        const allBuyers = buildTwistBuyerSummary();
        const q = (searchTerm || '').trim().toLowerCase();
        const filtered = q
            ? allBuyers.filter(b => b.buyer.toLowerCase().includes(q))
            : allBuyers;

        const tbody = document.getElementById('twist-buyer-tbody');
        const tfoot = document.getElementById('twist-buyer-tfoot');
        const footer = document.getElementById('twist-buyer-footer');
        if (!tbody) return;

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center" style="padding:24px; color:var(--text-tertiary);">조회된 거래처가 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '<span>0개 거래처 조회됨</span>';
            return;
        }

        const totCount = filtered.reduce((s, r) => s + r.count, 0);
        const totSupply = filtered.reduce((s, r) => s + r.supply, 0);
        const totTax = filtered.reduce((s, r) => s + r.tax, 0);
        const totTotal = filtered.reduce((s, r) => s + r.total, 0);
        const totShare = filtered.reduce((s, r) => s + r.share, 0);

        tbody.innerHTML = filtered.map((b, i) => `
            <tr>
                <td class="text-center" style="color:var(--text-tertiary); font-weight:600;">${i + 1}</td>
                <td style="font-weight:600; color:var(--text-primary);">${escapeHtmlNgs(b.buyer)}</td>
                <td class="text-center">${b.count.toLocaleString()}건</td>
                <td class="text-right amount">${b.supply.toLocaleString()}원</td>
                <td class="text-right amount">${b.tax.toLocaleString()}원</td>
                <td class="text-right amount" style="color:var(--accent-indigo); font-weight:600;">${b.total.toLocaleString()}원</td>
                <td class="text-right amount">${b.share.toFixed(1)}%</td>
            </tr>
        `).join('');

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td colspan="2" class="text-center">합계 (${filtered.length}개 거래처)</td>
                    <td class="text-center">${totCount.toLocaleString()}건</td>
                    <td class="text-right amount">${totSupply.toLocaleString()}원</td>
                    <td class="text-right amount">${totTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${totTotal.toLocaleString()}원</td>
                    <td class="text-right amount">${totShare.toFixed(1)}%</td>
                </tr>
            `;
        }

        if (footer) {
            footer.innerHTML = `
                <span>총 ${filtered.length}개 거래처 · ${totCount.toLocaleString()}건</span>
                <span>공급가액 합계: <strong>${formatFullCurrency(totSupply)}</strong> · VAT포함 합계: <strong style="color:var(--accent-indigo);">${formatFullCurrency(totTotal)}</strong></span>
            `;
        }
    }

    function renderTwistSalesList(searchTerm = '') {
        const data = getTwistFilteredRecords(state.twistSalesData, true);
        const q = (searchTerm || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.spec && r.spec.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const tbody = document.getElementById('twist-sales-tbody');
        const tfoot = document.getElementById('twist-sales-tfoot');
        const footer = document.getElementById('twist-sales-footer');
        if (!tbody) return;

        const wrapper = tbody.closest('.table-wrapper');
        if (wrapper) wrapper.scrollTop = 0;

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center" style="padding:24px; color:var(--text-tertiary);">조회된 TWIST 판매 내역이 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '<span>0건 조회됨</span>';
            return;
        }

        const totalQty = filtered.reduce((s, r) => s + (r.qty || 0), 0);
        const totalSupply = filtered.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const totalTax = filtered.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const totalAmount = filtered.reduce((s, r) => s + (r.totalAmount || 0), 0);

        tbody.innerHTML = filtered.map(r => {
            const origIdx = state.twistSalesData.indexOf(r);
            return `
                <tr data-type="twist-sales" data-idx="${origIdx}">
                    <td>${escapeHtmlNgs(r.dateNo)}</td>
                    <td style="font-weight:600; color:var(--text-primary);">${escapeHtmlNgs(r.buyer || '-')}</td>
                    <td style="font-family:monospace; font-size:0.82rem; color:var(--accent-indigo);">${escapeHtmlNgs(r.code || '-')}</td>
                    <td style="max-width:240px; overflow:hidden; text-overflow:ellipsis;" title="${escapeHtmlNgs(r.name)}">${escapeHtmlNgs(r.name || '-')}</td>
                    <td>${escapeHtmlNgs(r.spec || '-')}</td>
                    <td class="text-center" style="font-weight:600;">${(r.qty || 0).toLocaleString()}</td>
                    <td class="text-right amount">${(r.unitPrice || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.supplyAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.taxAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${(r.totalAmount || 0).toLocaleString()}원</td>
                </tr>
            `;
        }).join('');

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td colspan="5" class="text-center">합계 (${filtered.length.toLocaleString()}건)</td>
                    <td class="text-center">${totalQty.toLocaleString()}</td>
                    <td class="text-right">-</td>
                    <td class="text-right amount">${totalSupply.toLocaleString()}원</td>
                    <td class="text-right amount">${totalTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${totalAmount.toLocaleString()}원</td>
                </tr>
            `;
        }

        if (footer) {
            footer.innerHTML = `
                <span>${filtered.length.toLocaleString()}건 조회됨</span>
                <span class="table-footer-total" style="display:flex; gap:18px; flex-wrap:wrap; align-items:center;">
                    <span>공급가액: <strong>${formatFullCurrency(totalSupply)}</strong></span>
                    <span>부가세: <strong>${formatFullCurrency(totalTax)}</strong></span>
                    <span>합계금액: <strong style="color:var(--accent-indigo);">${formatFullCurrency(totalAmount)}</strong></span>
                </span>
            `;
        }
    }

    function renderTwistPurchaseList(searchTerm = '') {
        const data = getTwistFilteredRecords(state.twistPurchaseData, true);
        const q = (searchTerm || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.supplier && r.supplier.toLowerCase().includes(q)) ||
                (r.client && r.client.toLowerCase().includes(q)) ||
                (r.spec && r.spec.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const tbody = document.getElementById('twist-purchase-tbody');
        const tfoot = document.getElementById('twist-purchase-tfoot');
        const footer = document.getElementById('twist-purchase-footer');
        if (!tbody) return;

        const wrapper = tbody.closest('.table-wrapper');
        if (wrapper) wrapper.scrollTop = 0;

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="11" class="text-center" style="padding:24px; color:var(--text-tertiary);">조회된 TWIST 매입 내역이 없습니다.</td></tr>';
            if (tfoot) tfoot.innerHTML = '';
            if (footer) footer.innerHTML = '<span>0건 조회됨</span>';
            return;
        }

        const totalQty = filtered.reduce((s, r) => s + (r.qty || 0), 0);
        const totalSupply = filtered.reduce((s, r) => s + (r.supplyAmount || 0), 0);
        const totalTax = filtered.reduce((s, r) => s + (r.taxAmount || 0), 0);
        const totalAmount = filtered.reduce((s, r) => s + (r.totalAmount || 0), 0);

        tbody.innerHTML = filtered.map(r => {
            const origIdx = state.twistPurchaseData.indexOf(r);
            return `
                <tr data-type="twist-purchase" data-idx="${origIdx}">
                    <td>${escapeHtmlNgs(r.dateNo)}</td>
                    <td style="font-weight:600; color:var(--text-primary);">${escapeHtmlNgs(r.supplier || '-')}</td>
                    <td>${escapeHtmlNgs(r.client || '-')}</td>
                    <td>${escapeHtmlNgs(r.spec || '-')}</td>
                    <td style="font-family:monospace; font-size:0.82rem; color:var(--accent-indigo);">${escapeHtmlNgs(r.code || '-')}</td>
                    <td style="max-width:220px; overflow:hidden; text-overflow:ellipsis;" title="${escapeHtmlNgs(r.name)}">${escapeHtmlNgs(r.name || '-')}</td>
                    <td class="text-center" style="font-weight:600;">${(r.qty || 0).toLocaleString()}</td>
                    <td class="text-right amount">${(r.unitPrice || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.supplyAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount">${(r.taxAmount || 0).toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--text-primary);">${(r.totalAmount || 0).toLocaleString()}원</td>
                </tr>
            `;
        }).join('');

        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="total-row">
                    <td colspan="6" class="text-center">합계 (${filtered.length.toLocaleString()}건)</td>
                    <td class="text-center">${totalQty.toLocaleString()}</td>
                    <td class="text-right">-</td>
                    <td class="text-right amount">${totalSupply.toLocaleString()}원</td>
                    <td class="text-right amount">${totalTax.toLocaleString()}원</td>
                    <td class="text-right amount" style="color:var(--accent-indigo);">${totalAmount.toLocaleString()}원</td>
                </tr>
            `;
        }

        if (footer) {
            footer.innerHTML = `
                <span>${filtered.length.toLocaleString()}건 조회됨</span>
                <span class="table-footer-total" style="display:flex; gap:18px; flex-wrap:wrap; align-items:center;">
                    <span>공급가액: <strong>${formatFullCurrency(totalSupply)}</strong></span>
                    <span>부가세: <strong>${formatFullCurrency(totalTax)}</strong></span>
                    <span>합계금액: <strong style="color:var(--accent-indigo);">${formatFullCurrency(totalAmount)}</strong></span>
                </span>
            `;
        }
    }


    // ===== 고정지출 월별 산출 헬퍼 =====
    function getMonthlyFixedExpenses(monthKey) {
        let labor = 0;
        const laborEntry = (state.fixedLaborData || []).find(d => {
            if (!d.month) return false;
            const m = d.month.match(/(\d+)년\s+(\d+)월/);
            const norm = m ? `${m[1]}-${String(m[2]).padStart(2, '0')}` : d.month;
            return norm === monthKey;
        });
        if (laborEntry && laborEntry.items) {
            laborEntry.items.forEach(i => {
                labor += (i.salary || 0) + (i.ins || 0) + (i.card || 0);
            });
        }

        let office = 0;
        const officeEntry = (state.fixedOfficeData || []).find(d => d.month === monthKey);
        if (officeEntry) {
            (state.fixedOfficeColumns || []).forEach(col => {
                office += (officeEntry[col.id] || 0);
            });
        }

        let vendor = 0;
        const vendorEntry = (state.fixedVendorData || []).find(d => d.month === monthKey);
        if (vendorEntry) {
            (state.fixedVendorColumns || []).forEach(col => {
                vendor += (vendorEntry[col.id] || 0);
            });
        }

        return { labor, office, vendor, total: labor + office + vendor };
    }

    // ===== 영업순이익 (고정지출 포함) 뷰 렌더 =====
    function renderOperatingProfitView() {
        const months = new Set();
        state.salesData.forEach(r => { const m = getMonth(r.date); if (m) months.add(m); });
        state.cardSalesData.forEach(r => { const m = getMonth(r.date); if (m) months.add(m); });
        state.purchaseData.forEach(r => { const m = getMonth(r.date); if (m) months.add(m); });
        (state.fixedLaborData || []).forEach(r => {
            if (r.month) {
                const match = r.month.match(/(\d+)년\s+(\d+)월/);
                if (match) months.add(`${match[1]}-${String(match[2]).padStart(2, '0')}`);
                else if (r.month.includes('-')) months.add(r.month);
            }
        });
        (state.fixedOfficeData || []).forEach(r => { if (r.month) months.add(r.month); });
        (state.fixedVendorData || []).forEach(r => { if (r.month) months.add(r.month); });
        const sortedMonths = [...months].sort();

        // 월별 정산 데이터 집계 (공급가액 기준 실질 정산)
        const allMonthlyData = sortedMonths.map(m => {
            let salesSupply = 0;
            let salesTotal = 0;
            state.salesData.forEach(r => {
                if (getMonth(r.date) === m) {
                    salesSupply += r.supplyAmount;
                    salesTotal += r.totalAmount;
                }
            });
            let cardSupply = 0;
            let cardTotal = 0;
            state.cardSalesData.forEach(r => {
                if (getMonth(r.date) === m) {
                    cardTotal += r.totalAmount;
                    const tax = Math.round(r.totalAmount / 11);
                    cardSupply += (r.totalAmount - tax);
                }
            });

            const totalSales = salesSupply + cardSupply;

            let purchaseSupply = 0;
            let purchaseTotal = 0;
            state.purchaseData.forEach(r => {
                if (getMonth(r.date) === m) {
                    purchaseSupply += r.supplyAmount;
                    purchaseTotal += r.totalAmount;
                }
            });

            const grossProfit = totalSales - purchaseSupply;
            const fixed = getMonthlyFixedExpenses(m);
            const netProfit = grossProfit - fixed.total;
            const profitRate = totalSales !== 0 ? ((netProfit / totalSales) * 100) : 0;

            const mParts = m.split('-');
            const label = parseInt(mParts[1], 10) + '월';

            return {
                monthKey: m,
                label,
                totalSales,
                salesSupply,
                salesTotal,
                cardSupply,
                cardTotal,
                purchaseSupply,
                purchaseTotal,
                grossProfit,
                labor: fixed.labor,
                office: fixed.office,
                vendor: fixed.vendor,
                fixedTotal: fixed.total,
                netProfit,
                profitRate
            };
        });

        // 기간 필터 적용
        let filteredMonthlyData = allMonthlyData;
        if (state.currentPeriod === 'yearly' && state.selectedSubPeriod) {
            filteredMonthlyData = allMonthlyData.filter(d => d.monthKey.startsWith(`${state.selectedSubPeriod}-`));
        } else if (state.currentPeriod === 'monthly' && state.selectedSubPeriod) {
            filteredMonthlyData = allMonthlyData.filter(d => d.monthKey === state.selectedSubPeriod);
        } else if (state.currentPeriod === 'quarterly' && state.selectedSubPeriod) {
            filteredMonthlyData = allMonthlyData.filter(d => {
                const parts = d.monthKey.split('-');
                const q = Math.ceil(parseInt(parts[1], 10) / 3);
                return `${parts[0]}-Q${q}` === state.selectedSubPeriod;
            });
        }

        // 요약 카드 계산
        const sumSales = filteredMonthlyData.reduce((s, d) => s + d.totalSales, 0);
        const sumPurchases = filteredMonthlyData.reduce((s, d) => s + d.purchaseSupply, 0);
        const sumLabor = filteredMonthlyData.reduce((s, d) => s + d.labor, 0);
        const sumOffice = filteredMonthlyData.reduce((s, d) => s + d.office, 0);
        const sumVendor = filteredMonthlyData.reduce((s, d) => s + d.vendor, 0);
        const sumFixed = sumLabor + sumOffice + sumVendor;
        const sumNetProfit = sumSales - sumPurchases - sumFixed;
        const netProfitRate = sumSales !== 0 ? ((sumNetProfit / sumSales) * 100).toFixed(1) : '0.0';

        const cardsContainer = document.getElementById('operating-profit-summary-cards');
        if (cardsContainer) {
            cardsContainer.innerHTML = [
                createSummaryCard('indigo', ICONS.sales, '총매출액 (A)',
                    formatCurrency(sumSales),
                    `세금계산서 + 카드매출 공급가액 합산`),
                createSummaryCard('rose', ICONS.purchase, '매입 원가 (B)',
                    formatCurrency(sumPurchases),
                    `제품/원자재 공급가액 합계`),
                createSummaryCard('amber', ICONS.profit, '고정지출 합계 (C)',
                    formatCurrency(sumFixed),
                    `인건비: ${formatShortCurrency(sumLabor)} · 사무실: ${formatShortCurrency(sumOffice)} · 거래처: ${formatShortCurrency(sumVendor)}`),
                createSummaryCard('emerald', ICONS.profit, '실질 영업순이익',
                    formatCurrency(sumNetProfit),
                    sumNetProfit >= 0
                        ? `<span class="positive">▲ 흑자 (${netProfitRate}%) · 매출 대비</span>`
                        : `<span class="negative">▼ 적자 (${netProfitRate}%) · 매출 대비</span>`)
            ].join('');
        }

        // 차트 업데이트 (전체 월별 데이터 추이 표시)
        updateOperatingProfitChart('operating-profit-chart', allMonthlyData);

        // 테이블 렌더링 (역순: 최신월 먼저 표시)
        const tbody = document.getElementById('operating-profit-tbody');
        if (tbody) {
            const displayRows = [...filteredMonthlyData].reverse();
            let rowsHtml = displayRows.map(d => {
                const profitCls = d.netProfit >= 0 ? 'profit-positive' : 'profit-negative';
                const rateCls = d.profitRate >= 0 ? 'ratio-positive' : 'ratio-negative';
                const statusBadge = d.netProfit >= 0
                    ? `<span style="background: rgba(16, 185, 129, 0.15); color: #059669; padding: 3px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;">흑자</span>`
                    : `<span style="background: rgba(244, 63, 94, 0.15); color: #e11d48; padding: 3px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;">적자</span>`;

                return `
                    <tr>
                        <td style="font-weight: 600;">${d.monthKey} (${d.label})</td>
                        <td class="text-right">${d.totalSales.toLocaleString()}원</td>
                        <td class="text-right">${d.purchaseSupply.toLocaleString()}원</td>
                        <td class="text-right" style="color: var(--accent-indigo); font-weight: 600;">${d.grossProfit.toLocaleString()}원</td>
                        <td class="text-right" style="font-size: 0.85rem; color: var(--text-secondary);">${d.labor > 0 ? d.labor.toLocaleString() + '원' : '-'}</td>
                        <td class="text-right" style="font-size: 0.85rem; color: var(--text-secondary);">${d.office > 0 ? d.office.toLocaleString() + '원' : '-'}</td>
                        <td class="text-right" style="font-size: 0.85rem; color: var(--text-secondary);">${d.vendor > 0 ? d.vendor.toLocaleString() + '원' : '-'}</td>
                        <td class="text-right" style="font-weight: 600; color: #d97706; background: rgba(245, 158, 11, 0.04);">${d.fixedTotal > 0 ? d.fixedTotal.toLocaleString() + '원' : '-'}</td>
                        <td class="text-right ${profitCls}" style="font-weight: 700; background: rgba(16, 185, 129, 0.04);">${d.netProfit.toLocaleString()}원</td>
                        <td class="text-right ${rateCls}" style="font-weight: 600;">${d.profitRate.toFixed(1)}%</td>
                        <td class="text-center">${statusBadge}</td>
                    </tr>
                `;
            }).join('');

            // 전체 합계 행
            const grandSales = filteredMonthlyData.reduce((s, d) => s + d.totalSales, 0);
            const grandPurchases = filteredMonthlyData.reduce((s, d) => s + d.purchaseSupply, 0);
            const grandGross = grandSales - grandPurchases;
            const grandLabor = filteredMonthlyData.reduce((s, d) => s + d.labor, 0);
            const grandOffice = filteredMonthlyData.reduce((s, d) => s + d.office, 0);
            const grandVendor = filteredMonthlyData.reduce((s, d) => s + d.vendor, 0);
            const grandFixed = grandLabor + grandOffice + grandVendor;
            const grandNet = grandGross - grandFixed;
            const grandRate = grandSales !== 0 ? ((grandNet / grandSales) * 100).toFixed(1) : '0.0';
            const grandCls = grandNet >= 0 ? 'profit-positive' : 'profit-negative';
            const grandBadge = grandNet >= 0
                ? `<span style="background: rgba(16, 185, 129, 0.2); color: #047857; padding: 4px 10px; border-radius: 6px; font-size: 0.8rem; font-weight: 800;">총 흑자</span>`
                : `<span style="background: rgba(244, 63, 94, 0.2); color: #be123c; padding: 4px 10px; border-radius: 6px; font-size: 0.8rem; font-weight: 800;">총 적자</span>`;

            rowsHtml += `
                <tr class="total-row" style="background: var(--bg-tertiary); font-weight: 700; border-top: 2px solid var(--border-light);">
                    <td>선택 기간 합계</td>
                    <td class="text-right">${grandSales.toLocaleString()}원</td>
                    <td class="text-right">${grandPurchases.toLocaleString()}원</td>
                    <td class="text-right" style="color: var(--accent-indigo); font-weight: 700;">${grandGross.toLocaleString()}원</td>
                    <td class="text-right">${grandLabor.toLocaleString()}원</td>
                    <td class="text-right">${grandOffice.toLocaleString()}원</td>
                    <td class="text-right">${grandVendor.toLocaleString()}원</td>
                    <td class="text-right" style="color: #b45309;">${grandFixed.toLocaleString()}원</td>
                    <td class="text-right ${grandCls}" style="font-size: 1.05rem;">${grandNet.toLocaleString()}원</td>
                    <td class="text-right ${grandCls}">${grandRate}%</td>
                    <td class="text-center">${grandBadge}</td>
                </tr>
            `;

            tbody.innerHTML = rowsHtml;
        }
    }

    // ===== 영업순이익 복합 차트 =====
    function updateOperatingProfitChart(canvasId, monthlyData) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        if (state.charts[canvasId]) {
            state.charts[canvasId].destroy();
        }

        const sorted = [...monthlyData].sort((a, b) => a.monthKey.localeCompare(b.monthKey));
        const labels = sorted.map(d => d.label);

        state.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    {
                        type: 'line',
                        label: '영업순이익',
                        data: sorted.map(d => d.netProfit),
                        borderColor: '#8b5cf6',
                        backgroundColor: '#8b5cf6',
                        borderWidth: 3,
                        pointBackgroundColor: '#8b5cf6',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        fill: false,
                        yAxisID: 'y',
                        order: 1
                    },
                    {
                        type: 'bar',
                        label: '총매출 (A)',
                        data: sorted.map(d => d.totalSales),
                        backgroundColor: 'rgba(99, 102, 241, 0.75)',
                        borderColor: '#6366f1',
                        borderWidth: 1,
                        borderRadius: 4,
                        order: 2
                    },
                    {
                        type: 'bar',
                        label: '매입원가 (B)',
                        data: sorted.map(d => d.purchaseSupply),
                        backgroundColor: 'rgba(244, 63, 94, 0.75)',
                        borderColor: '#f43f5e',
                        borderWidth: 1,
                        borderRadius: 4,
                        order: 3
                    },
                    {
                        type: 'bar',
                        label: '고정지출 (C)',
                        data: sorted.map(d => d.fixedTotal),
                        backgroundColor: 'rgba(245, 158, 11, 0.75)',
                        borderColor: '#f59e0b',
                        borderWidth: 1,
                        borderRadius: 4,
                        order: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            boxWidth: 8,
                            font: { family: "'Inter', 'Noto Sans KR', sans-serif", size: 12, weight: '600' },
                            color: '#5c564a'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(30, 27, 22, 0.95)',
                        titleFont: { size: 13, weight: '700' },
                        bodyFont: { size: 12 },
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label(context) {
                                return ` ${context.dataset.label}: ${context.raw.toLocaleString()}원`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { family: "'Inter', 'Noto Sans KR', sans-serif", weight: '600' }, color: '#5c564a' }
                    },
                    y: {
                        grid: { color: 'rgba(0, 0, 0, 0.05)' },
                        ticks: {
                            font: { family: "'JetBrains Mono', monospace" },
                            color: '#8a8278',
                            callback(val) {
                                return formatShortCurrency(val);
                            }
                        }
                    }
                }
            }
        });
    }

    // ===== 뷰 전환 =====
    function switchView(viewName) {
        if ((viewName === 'vat' || viewName === 'fixed-expenses' || viewName === 'operating-profit') && !state.isVatAuthorized) {
            state.pendingView = viewName;
            const modal = document.getElementById('password-modal');
            const input = document.getElementById('vat-password-input');
            const errorMsg = document.getElementById('password-error');
            const descEl = modal ? modal.querySelector('.modal-body p') : null;
            if (descEl) {
                if (viewName === 'fixed-expenses') {
                    descEl.innerHTML = '고정지출 내역을 조회하려면<br>관리자 비밀번호를 입력해 주세요.';
                } else if (viewName === 'operating-profit') {
                    descEl.innerHTML = '영업순이익 내역을 조회하려면<br>관리자 비밀번호(0610)를 입력해 주세요.';
                } else {
                    descEl.innerHTML = '부가세 신고 내역을 조회하려면<br>관리자 비밀번호를 입력해 주세요.';
                }
            }
            if (modal && input) {
                input.value = '';
                if (errorMsg) errorMsg.style.display = 'none';
                modal.classList.add('active');
                input.focus();
            }
            return;
        }

        state.currentView = viewName;
        sessionStorage.setItem('current_view', viewName);

        // 네비게이션 활성화
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        const navEl = document.getElementById(`nav-${viewName}`);
        if (navEl) navEl.classList.add('active');

        // 뷰 전환
        document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
        const viewEl = document.getElementById(`view-${viewName}`);
        if (viewEl) viewEl.classList.add('active');

        // 타이틀 업데이트
        const titles = {
            'dashboard': ['종합 현황', '매출, 카드매출, 매입 종합 현황을 확인합니다.'],
            'operating-profit': ['영업순이익 (고정지출 반영)', '매출, 매입 및 고정지출(인건비·사무실·거래처)을 종합 반영한 실질 영업순이익 현황입니다.'],
            'sales': ['매출 내역', '세금계산서 기반 매출 세부내역을 확인합니다.'],
            'inventory': ['ExT 재고관리', 'ExTransfection 제품군별 기초 입고 및 판매 대비 재고 현황입니다.'],
            'nujen': ['뉴진스 재고관리', 'NuGen 제품군별 기초 입고 및 판매 대비 재고 현황입니다.'],
            'card-sales': ['카드매출 내역', '카드매출전표 세부내역을 확인합니다.'],
            'purchases': ['매입 내역', '세금계산서 기반 매입 세부내역을 확인합니다.'],
            'vat': ['부가세 신고', '2026년 상반기 부가가치세 신고를 위한 세금계산서 및 신용카드 매입 집계 현황입니다.'],
            'fixed-expenses': ['고정지출 관리', '인건비, 사무실비용, 고정 거래처 지출 내역입니다.'],
            'ext-inventory': ['EXT 재고관리', 'EXT 품목별 재고현황, 판매단가 기준 매출·매출총이익 및 나노엔텍 선매입 현황입니다.'],
            'ngs-inventory': ['NGS 재고관리', '매입·판매 내역 기반 NGS 품목별 재고현황 및 연·분기·월 결산 보고서입니다.'],
            'twist-settlement': ['TWIST 결산', 'TWIST(주식회사 엑소젠) 매입·판매 내역 기반 연도별·분기별·월별 결산 보고서입니다.']
        };
        const [title, desc] = titles[viewName] || ['', ''];
        document.getElementById('page-title').textContent = title;
        document.getElementById('page-desc').textContent = desc;

        // 뷰 전환 시 기간 드롭다운 갱신 (연도별/월별/분기별 모드인 경우)
        if (state.currentPeriod !== 'all') {
            const subSelector = document.getElementById('sub-period-selector');
            const subSelect = document.getElementById('sub-period-select');
            if (subSelector) subSelector.style.display = 'block';
            if (subSelect) {
                const periods = getAvailablePeriods(state.currentPeriod);
                subSelect.innerHTML = periods.map(p => {
                    const label = getSubPeriodLabel(state.currentPeriod, p);
                    return `<option value="${p}">${label}</option>`;
                }).join('');
                if (!periods.includes(state.selectedSubPeriod)) {
                    const currentYear = String(new Date().getFullYear());
                    state.selectedSubPeriod = (state.currentPeriod === 'yearly' && periods.includes(currentYear))
                        ? currentYear
                        : (periods[0] || null);
                }
                if (state.selectedSubPeriod) subSelect.value = state.selectedSubPeriod;
            }
        }

        renderCurrentView();

        // 모바일: 사이드바 닫기
        document.getElementById('sidebar').classList.remove('open');
    }

    function renderCurrentView() {
        switch (state.currentView) {
            case 'dashboard': renderDashboard(); break;
            case 'operating-profit': renderOperatingProfitView(); break;
            case 'sales': renderSalesView(); break;
            case 'inventory': renderInventoryView(); break;
            case 'nujen': renderNujenView(); break;
            case 'card-sales': renderCardSalesView(); break;
            case 'purchases': renderPurchasesView(); break;
            case 'vat': renderVatView(); break;
            case 'fixed-expenses': renderFixedExpensesView(); break;
            case 'ext-inventory': renderExtInventoryView(); break;
            case 'ngs-inventory': renderNgsInventoryView(); break;
            case 'twist-settlement': renderTwistSettlementView(); break;
        }
    }

    // ===== 기간 선택 =====
    function switchPeriod(period) {
        state.currentPeriod = period;

        document.querySelectorAll('.period-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-period="${period}"]`).classList.add('active');

        const subSelector = document.getElementById('sub-period-selector');
        const subSelect = document.getElementById('sub-period-select');

        if (period === 'all') {
            subSelector.style.display = 'none';
            state.selectedSubPeriod = null;
        } else {
            subSelector.style.display = 'block';
            const periods = getAvailablePeriods(period);
            subSelect.innerHTML = periods.map(p => {
                const label = getSubPeriodLabel(period, p);
                return `<option value="${p}">${label}</option>`;
            }).join('');
            const currentYear = String(new Date().getFullYear());
            if (period === 'yearly' && periods.includes(currentYear)) {
                state.selectedSubPeriod = currentYear;
            } else {
                state.selectedSubPeriod = periods[0] || null;
            }
            if (state.selectedSubPeriod) subSelect.value = state.selectedSubPeriod;
        }

        renderCurrentView();
    }

    // ===== 모달 (세부 상세) =====
    function showDetailModal(type, idx) {
        const modal = document.getElementById('detail-modal');
        const body = document.getElementById('modal-body');
        const title = document.getElementById('modal-title');
        let html = '';

        if (type === 'twist-sales') {
            const r = state.twistSalesData[idx];
            if (!r) return;
            title.textContent = 'TWIST 판매 거래 상세';
            html = buildDetailHTML([
                ['일자-No.', r.dateNo],
                ['거래처명', r.buyer || '-'],
                ['품목코드', r.code || '-'],
                ['품목명(규격)', r.name || '-'],
                ['사양', r.spec || '-'],
                ['수량', (r.qty || 0).toLocaleString()],
                ['단가', formatFullCurrency(r.unitPrice || 0)],
                ['공급가액', formatFullCurrency(r.supplyAmount || 0)],
                ['부가세', formatFullCurrency(r.taxAmount || 0)],
                ['합계금액', { value: formatFullCurrency(r.totalAmount || 0), highlight: true }]
            ]);
        } else if (type === 'twist-purchase') {
            const r = state.twistPurchaseData[idx];
            if (!r) return;
            title.textContent = 'TWIST 매입 거래 상세';
            html = buildDetailHTML([
                ['일자-No.', r.dateNo],
                ['구매처명', r.supplier || '-'],
                ['납품처', r.client || '-'],
                ['사양', r.spec || '-'],
                ['품목코드', r.code || '-'],
                ['품목명(규격)', r.name || '-'],
                ['수량', (r.qty || 0).toLocaleString()],
                ['단가', formatFullCurrency(r.unitPrice || 0)],
                ['공급가액', formatFullCurrency(r.supplyAmount || 0)],
                ['부가세', formatFullCurrency(r.taxAmount || 0)],
                ['합계금액', { value: formatFullCurrency(r.totalAmount || 0), highlight: true }]
            ]);
        } else if (type === 'ngs-inv-sales') {
            const r = state.ngsInvSalesData[idx];
            if (!r) return;
            title.textContent = 'NGS 판매 거래 상세';
            html = buildDetailHTML([
                ['일자-No.', r.dateNo],
                ['거래처명', r.buyer || '-'],
                ['품목코드', r.code || '-'],
                ['품목명(규격)', r.name || '-'],
                ['수량', (r.qty || 0).toLocaleString() + '개'],
                ['단가', formatFullCurrency(r.unitPrice || 0)],
                ['공급가액', formatFullCurrency(r.supplyAmount || 0)],
                ['부가세', formatFullCurrency(r.taxAmount || 0)],
                ['합계금액', { value: formatFullCurrency(r.totalAmount || 0), highlight: true }]
            ]);
        } else if (type === 'ngs-inv-purchase') {
            const r = state.ngsInvPurchaseData[idx];
            if (!r) return;
            title.textContent = 'NGS 매입 거래 상세';
            html = buildDetailHTML([
                ['일자-No.', r.dateNo],
                ['구매처명', r.supplier || '-'],
                ['납품처', r.client || '-'],
                ['사양', r.spec || '-'],
                ['품목코드', r.code || '-'],
                ['품목명(규격)', r.name || '-'],
                ['수량', (r.qty || 0).toLocaleString() + '개'],
                ['단가', formatFullCurrency(r.unitPrice || 0)],
                ['공급가액', formatFullCurrency(r.supplyAmount || 0)],
                ['부가세', formatFullCurrency(r.taxAmount || 0)],
                ['합계금액', { value: formatFullCurrency(r.totalAmount || 0), highlight: true }]
            ]);
        } else if (type === 'nujen-sales') {
            const r = state.nujenSalesData[idx];
            if (!r) return;
            title.textContent = '뉴진스 매출 상세';
            html = buildDetailHTML([
                ['일자/번호', r.dateNo],
                ['거래처', r.buyer],
                ['품목코드', r.code || '-'],
                ['품목명', r.name || '-'],
                ['수량', (r.qty || 0).toLocaleString() + '개'],
                ['단가', formatFullCurrency(r.unitPrice)],
                ['공급가액', formatFullCurrency(r.supplyAmount)],
                ['세액', formatFullCurrency(r.taxAmount)],
                ['합계금액', { value: formatFullCurrency(r.totalAmount), highlight: true }]
            ]);
        } else if (type === 'ext-sales') {
            const r = state.extSalesData[idx];
            if (!r) return;
            title.textContent = 'ExT 매출 상세';
            html = buildDetailHTML([
                ['일자/번호', r.dateNo],
                ['거래처', r.buyer],
                ['수금일자', r.collectionDate || '-'],
                ['품목코드', r.code || '-'],
                ['품목명', r.name || '-'],
                ['수량', (r.qty || 0).toLocaleString() + '개'],
                ['단가', formatFullCurrency(r.unitPrice)],
                ['공급가액', formatFullCurrency(r.supplyAmount)],
                ['세액', formatFullCurrency(r.taxAmount)],
                ['합계금액', { value: formatFullCurrency(r.totalAmount), highlight: true }]
            ]);
        } else if (type === 'sales') {
            const r = state.salesData[idx];
            if (!r) return;
            title.textContent = '매출 거래 상세';
            html = buildDetailHTML([
                ['작성일자', r.date],
                ['승인번호', r.approvalNo],
                ['발급일자', r.issueDate],
                ['거래처(공급받는자)', r.buyerName],
                ['대표자', r.buyerCeo],
                ['사업자등록번호', r.buyerBizNo],
                ['주소', r.buyerAddr],
                ['합계금액', { value: formatFullCurrency(r.totalAmount), highlight: true }],
                ['공급가액', formatFullCurrency(r.supplyAmount)],
                ['세액', formatFullCurrency(r.taxAmount)],
                ['분류', r.classification],
                ['종류', r.type],
                ['발급유형', r.issueType],
                ['비고', r.note || '-'],
                ['품목명', r.itemName || '-'],
                ['품목규격', r.itemSpec || '-'],
                ['품목수량', r.itemQty || '-'],
                ['품목단가', r.itemUnitPrice || '-'],
            ]);
        } else if (type === 'purchases') {
            const r = state.purchaseData[idx];
            if (!r) return;
            title.textContent = '매입 거래 상세';
            html = buildDetailHTML([
                ['작성일자', r.date],
                ['승인번호', r.approvalNo],
                ['발급일자', r.issueDate],
                ['거래처(공급자)', r.supplierName],
                ['대표자', r.supplierCeo],
                ['사업자등록번호', r.supplierBizNo],
                ['주소', r.supplierAddr],
                ['합계금액', { value: formatFullCurrency(r.totalAmount), highlight: true }],
                ['공급가액', formatFullCurrency(r.supplyAmount)],
                ['세액', formatFullCurrency(r.taxAmount)],
                ['분류', r.classification],
                ['종류', r.type],
                ['발급유형', r.issueType],
                ['비고', r.note || '-'],
                ['품목명', r.itemName || '-'],
                ['품목규격', r.itemSpec || '-'],
                ['품목수량', r.itemQty || '-'],
                ['품목단가', r.itemUnitPrice || '-'],
            ]);
        }

        body.innerHTML = html;
        modal.classList.add('active');
    }

    function buildDetailHTML(rows) {
        return rows.map(([label, value]) => {
            const isObj = typeof value === 'object' && value !== null;
            const displayValue = isObj ? value.value : (value || '-');
            const cssClass = isObj && value.highlight ? ' highlight' : '';
            return `
                <div class="modal-detail-row">
                    <span class="modal-detail-label">${label}</span>
                    <span class="modal-detail-value${cssClass}">${displayValue}</span>
                </div>
            `;
        }).join('');
    }

    // ===== 이벤트 바인딩 =====
    function bindEvents() {
        // 네비게이션
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', e => {
                e.preventDefault();
                const view = item.dataset.view;
                if (view) switchView(view);
            });
        });

        // 기간 선택
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                switchPeriod(btn.dataset.period);
            });
        });

        // 하위 기간 선택
        document.getElementById('sub-period-select').addEventListener('change', e => {
            state.selectedSubPeriod = e.target.value;
            renderCurrentView();
        });

        // 사이드바 토글
        document.getElementById('sidebar-toggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('open');
        });

        // 검색
        document.getElementById('sales-search').addEventListener('input', e => {
            renderSalesView(e.target.value);
        });
        document.getElementById('purchases-search').addEventListener('input', e => {
            renderPurchasesView(e.target.value);
        });
        const extSalesSearch = document.getElementById('ext-sales-search');
        if (extSalesSearch) {
            extSalesSearch.addEventListener('input', e => {
                renderExtSalesList(e.target.value);
            });
        }
        const nujenSalesSearch = document.getElementById('nujen-sales-search');
        if (nujenSalesSearch) {
            nujenSalesSearch.addEventListener('input', e => {
                renderNujenSalesList(e.target.value);
            });
        }

        const extInvSalesSearch = document.getElementById('ext-inv-sales-search');
        if (extInvSalesSearch) {
            extInvSalesSearch.addEventListener('input', e => {
                renderExtInvSalesList(e.target.value);
            });
        }

        // EXT 품목별 재고 현황 구분 탭 이벤트
        document.querySelectorAll('#ext-inv-stock-tabs .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.extInvStockTab = btn.dataset.extStockTab || 'all';
                renderExtInventoryView();
            });
        });

        // EXT 매입 현황 구분 필터 이벤트
        document.querySelectorAll('#ext-inv-purchase-filter .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.extInvPurchaseFilter = btn.dataset.extPurchaseFilter || 'all';
                renderExtInvAddPurchaseList();
            });
        });

        // NGS 재고관리 컨트롤 이벤트
        document.querySelectorAll('#ngs-report-period-tabs .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.ngsReportGranularity = btn.dataset.ngsGranularity;
                renderNgsInventoryView();
            });
        });
        document.querySelectorAll('#ngs-report-basis-tabs .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.ngsReportBasis = btn.dataset.ngsBasis;
                renderNgsInventoryView();
            });
        });
        const ngsYearFilter = document.getElementById('ngs-report-year-filter');
        if (ngsYearFilter) {
            ngsYearFilter.addEventListener('change', e => {
                state.ngsReportYear = e.target.value;
                renderNgsInventoryView();
            });
        }
        document.querySelectorAll('#ngs-stock-status-filter .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.ngsStockStatusFilter = btn.dataset.stockStatus;
                document.querySelectorAll('#ngs-stock-status-filter .filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const skuSummary = getNgsInventorySummaryByCode();
                renderNgsStockTable(skuSummary, (document.getElementById('ngs-inv-stock-search') || {}).value || '');
            });
        });
        const ngsStockSearch = document.getElementById('ngs-inv-stock-search');
        if (ngsStockSearch) {
            ngsStockSearch.addEventListener('input', e => {
                const skuSummary = getNgsInventorySummaryByCode();
                renderNgsStockTable(skuSummary, e.target.value);
            });
        }
        const ngsSalesSearch = document.getElementById('ngs-inv-sales-search');
        if (ngsSalesSearch) {
            ngsSalesSearch.addEventListener('input', e => {
                renderNgsSalesList(e.target.value);
            });
        }
        const ngsPurchaseSearch = document.getElementById('ngs-inv-purchase-search');
        if (ngsPurchaseSearch) {
            ngsPurchaseSearch.addEventListener('input', e => {
                renderNgsPurchaseList(e.target.value);
            });
        }

        // TWIST 결산 컨트롤 이벤트
        document.querySelectorAll('#twist-report-period-tabs .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.twistReportGranularity = btn.dataset.twistGranularity;
                renderTwistSettlementView();
            });
        });
        document.querySelectorAll('#twist-report-basis-tabs .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.twistReportBasis = btn.dataset.twistBasis;
                renderTwistSettlementView();
            });
        });
        const twistYearFilter = document.getElementById('twist-report-year-filter');
        if (twistYearFilter) {
            twistYearFilter.addEventListener('change', e => {
                state.twistReportYear = e.target.value;
                renderTwistSettlementView();
            });
        }
        const twistBuyerSearch = document.getElementById('twist-buyer-search');
        if (twistBuyerSearch) {
            twistBuyerSearch.addEventListener('input', e => {
                renderTwistBuyerTable(e.target.value);
            });
        }
        const twistSalesSearch = document.getElementById('twist-sales-search');
        if (twistSalesSearch) {
            twistSalesSearch.addEventListener('input', e => {
                renderTwistSalesList(e.target.value);
            });
        }
        const twistPurchaseSearch = document.getElementById('twist-purchase-search');
        if (twistPurchaseSearch) {
            twistPurchaseSearch.addEventListener('input', e => {
                renderTwistPurchaseList(e.target.value);
            });
        }

        // 테이블 클릭 → 상세 모달
        document.addEventListener('click', e => {
            const row = e.target.closest('tr[data-type]');
            if (row) {
                showDetailModal(row.dataset.type, parseInt(row.dataset.idx));
            }
        });

        // 모달 닫기
        document.getElementById('modal-close').addEventListener('click', () => {
            document.getElementById('detail-modal').classList.remove('active');
        });
        document.getElementById('detail-modal').addEventListener('click', e => {
            if (e.target === e.currentTarget) {
                document.getElementById('detail-modal').classList.remove('active');
            }
        });

        // 패스워드 모달 이벤트
        const pwdModal = document.getElementById('password-modal');
        if (pwdModal) {
            document.getElementById('password-modal-close').addEventListener('click', () => {
                pwdModal.classList.remove('active');
            });
            pwdModal.addEventListener('click', e => {
                if (e.target === e.currentTarget) {
                    pwdModal.classList.remove('active');
                }
            });
            document.getElementById('password-form').addEventListener('submit', e => {
                e.preventDefault();
                const pwInput = document.getElementById('vat-password-input');
                const errorMsg = document.getElementById('password-error');
                if (pwInput.value === '0610') {
                    pwdModal.classList.remove('active');
                    state.isVatAuthorized = true;
                    sessionStorage.setItem('vat_authorized', 'true');
                    const targetView = state.pendingView || 'vat';
                    state.pendingView = null;
                    switchView(targetView);
                } else {
                    errorMsg.style.display = 'block';
                    pwInput.value = '';
                    pwInput.focus();
                }
            });
        }

        // ESC로 모달 닫기
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                document.getElementById('detail-modal').classList.remove('active');
                if (pwdModal) pwdModal.classList.remove('active');
                const fixedModal = document.getElementById('fixed-register-modal');
                if (fixedModal) fixedModal.classList.remove('active');
                const csvModal = document.getElementById('csv-upload-modal');
                if (csvModal) csvModal.classList.remove('active');
                const vatModal = document.getElementById('vat-register-modal');
                if (vatModal) vatModal.classList.remove('active');
            }
        });

        // 고정지출 이벤트 바인딩
        bindFixedExpenseEvents();

        // 부가세 등록 이벤트 바인딩
        bindVatRegEvents();
        
        // CSV 업로드 이벤트 바인딩
        bindCsvUploadEvents();
    }

    // ===== 부가세 신고 렌더 =====
    function renderVatView() {
        const tbody = document.getElementById('vat-tbody');
        const tfoot = document.getElementById('vat-tfoot');
        const cardContainer = document.getElementById('vat-summary-cards');

        if (!tbody || !tfoot || !cardContainer) return;

        // 1. 세금계산서 및 카드매출 기반 집계 (기간별 필터링 적용)
        const filteredSales = getFilteredData(state.salesData);
        const filteredPurchases = getFilteredData(state.purchaseData);
        const filteredCardSales = getFilteredData(state.cardSalesData);

        // 세금계산서 매출
        const salesTaxInvoiceSupply = filteredSales.reduce((sum, d) => sum + (d.supplyAmount || 0), 0);
        const salesTaxInvoiceTax = filteredSales.reduce((sum, d) => sum + (d.taxAmount || 0), 0);

        // 카드 매출 (VAT 포함 금액에서 공급가액과 세액 분리 계산: 공급가액 = 합계 / 1.1, 세액 = 합계 - 공급가액)
        const totalCardSalesAmount = filteredCardSales.reduce((sum, d) => sum + (d.totalAmount || 0), 0);
        const cardSalesTax = Math.round(totalCardSalesAmount / 11);
        const cardSalesSupply = totalCardSalesAmount - cardSalesTax;

        // 최종 매출 합계
        const totalOutputVat = salesTaxInvoiceTax + cardSalesTax;
        const totalOutputSupply = salesTaxInvoiceSupply + cardSalesSupply;

        // 세금계산서 매입
        const purchaseTaxInvoiceSupply = filteredPurchases.reduce((sum, d) => sum + (d.supplyAmount || 0), 0);
        const purchaseTaxInvoiceTax = filteredPurchases.reduce((sum, d) => sum + (d.taxAmount || 0), 0);

        // 2. 신용카드 매입 기간별 필터링 기능
        function getFilteredVatCardData() {
            if (state.currentPeriod === 'all' || !state.selectedSubPeriod) return state.vatCardData;
            
            return state.vatCardData.filter(row => {
                if (state.currentPeriod === 'yearly') {
                    return row.month && row.month.substring(0, 4) === state.selectedSubPeriod;
                } else if (state.currentPeriod === 'monthly') {
                    return row.month === state.selectedSubPeriod;
                } else if (state.currentPeriod === 'quarterly') {
                    const monthNum = parseInt(row.month.substring(5, 7), 10);
                    const q = Math.ceil(monthNum / 3);
                    const qStr = `${row.month.substring(0, 4)}-Q${q}`;
                    return qStr === state.selectedSubPeriod;
                }
                return true;
            });
        }

        const activeVatCardData = getFilteredVatCardData();

        // 3. 신용카드 매입 집계 및 렌더링 함수
        function updateVatCalculations() {
            let totalDedCount = 0;
            let totalDedSupply = 0;
            let totalDedTax = 0;
            let totalDedTotal = 0;

            let totalTotCount = 0;
            let totalTotSupply = 0;
            let totalTotTax = 0;
            let totalTotTotal = 0;

            // 모든 카드 데이터의 행별 합계 계산 (화면에 보이지 않는 행들도 데이터를 최신으로 유지)
            state.vatCardData.forEach(row => {
                row.dedTotal = (row.dedSupply || 0) + (row.dedTax || 0);
                row.totTotal = (row.totSupply || 0) + (row.totTax || 0);
            });

            // 현재 선택된 기간의 행들만 합산하여 요약 및 합계 렌더링
            activeVatCardData.forEach(row => {
                totalDedCount += (row.dedCount || 0);
                totalDedSupply += (row.dedSupply || 0);
                totalDedTax += (row.dedTax || 0);
                totalDedTotal += (row.dedTotal || 0);

                totalTotCount += (row.totCount || 0);
                totalTotSupply += (row.totSupply || 0);
                totalTotTax += (row.totTax || 0);
                totalTotTotal += (row.totTotal || 0);
            });

            // 상단 요약 카드 데이터
            const outputVat = totalOutputVat;
            const inputVat = purchaseTaxInvoiceTax + totalTotTax;
            const netVat = outputVat - inputVat;

            cardContainer.innerHTML = `
                ${createSummaryCard('blue', ICONS.sales, '매출세액 (세금계산서 + 카드매출)', formatCurrency(outputVat), `세금계산서: ${formatCurrency(salesTaxInvoiceTax)} · 카드매출: ${formatCurrency(cardSalesTax)}`)}
                ${createSummaryCard('rose', ICONS.purchase, '매입세액 (세금계산서 + 카드공제)', formatCurrency(inputVat), `세금계산서: ${formatCurrency(purchaseTaxInvoiceTax)} · 신용카드: ${formatCurrency(totalTotTax)}`)}
                ${createSummaryCard(netVat <= 0 ? 'emerald' : 'amber', ICONS.tax, '예상 납부(환급)세액', formatCurrency(Math.abs(netVat)), netVat <= 0 ? '<span class="positive">환급 예정 (매입세액 초과)</span>' : '<span class="negative">납부 필요 (매출세액 초과)</span>')}
            `;

            tfoot.innerHTML = `
                <tr>
                    <td class="text-center" style="text-align:center; border-right:1px solid var(--border-subtle); font-weight: 600;">합계</td>
                    <td class="text-right" style="text-align:right; font-weight: 600;">${formatCommaNumber(totalDedCount)}</td>
                    <td class="text-right" style="text-align:right; font-weight: 600;">${formatCurrency(totalDedSupply)}</td>
                    <td class="text-right" style="text-align:right; font-weight: 600;">${formatCurrency(totalDedTax)}</td>
                    <td class="text-right" style="text-align:right; border-right:1px solid var(--border-subtle); font-weight: 600;">${formatCurrency(totalDedTotal)}</td>
                    <td class="text-right" style="text-align:right; font-weight: 600;">${formatCommaNumber(totalTotCount)}</td>
                    <td class="text-right" style="text-align:right; font-weight: 600;">${formatCurrency(totalTotSupply)}</td>
                    <td class="text-right" style="text-align:right; font-weight: 600;">${formatCurrency(totalTotTax)}</td>
                    <td class="text-right" style="text-align:right; font-weight: 600;">${formatCurrency(totalTotTotal)}</td>
                </tr>
            `;
        }

        // 4. 테이블 바디 그리기
        tbody.innerHTML = '';
        activeVatCardData.forEach((row) => {
            const dedTotalVal = row.dedTotal !== undefined ? row.dedTotal : ((row.dedSupply || 0) + (row.dedTax || 0));
            const totTotalVal = row.totTotal !== undefined ? row.totTotal : ((row.totSupply || 0) + (row.totTax || 0));
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="text-center" style="text-align:center; border-right:1px solid var(--border-subtle); font-weight:500;">${row.month}</td>
                
                <td class="text-right" style="text-align:right; padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input vat-input-count" data-month="${row.month}" data-field="dedCount" value="${formatCommaNumber(row.dedCount || 0)}">
                </td>
                <td class="text-right" style="text-align:right; padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input" data-month="${row.month}" data-field="dedSupply" value="${formatCommaNumber(row.dedSupply || 0)}">
                </td>
                <td class="text-right" style="text-align:right; padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input" data-month="${row.month}" data-field="dedTax" value="${formatCommaNumber(row.dedTax || 0)}">
                </td>
                <td class="text-right" style="text-align:right; border-right:1px solid var(--border-subtle); padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input" data-month="${row.month}" data-field="dedTotal" value="${formatCommaNumber(dedTotalVal)}" style="font-weight:600; color:var(--accent-indigo);">
                </td>
                
                <td class="text-right" style="text-align:right; padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input vat-input-count" data-month="${row.month}" data-field="totCount" value="${formatCommaNumber(row.totCount || 0)}">
                </td>
                <td class="text-right" style="text-align:right; padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input" data-month="${row.month}" data-field="totSupply" value="${formatCommaNumber(row.totSupply || 0)}">
                </td>
                <td class="text-right" style="text-align:right; padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input" data-month="${row.month}" data-field="totTax" value="${formatCommaNumber(row.totTax || 0)}">
                </td>
                <td class="text-right" style="text-align:right; padding: 2px 4px;">
                    <input type="text" inputmode="numeric" class="vat-input" data-month="${row.month}" data-field="totTotal" value="${formatCommaNumber(totTotalVal)}" style="font-weight:600;">
                </td>
            `;
            tbody.appendChild(tr);
        });

        updateVatCalculations();

        // 5. 실시간 입력 이벤트 바인딩
        tbody.querySelectorAll('.vat-input').forEach(input => {
            input.addEventListener('input', e => {
                formatInputWithCursor(e.target);
                const month = e.target.dataset.month;
                const field = e.target.dataset.field;
                const value = parseCommaNumber(e.target.value);

                const row = state.vatCardData.find(r => r.month === month);
                if (row) {
                    if (field === 'dedTotal') {
                        row.dedTotal = value;
                        row.dedSupply = Math.round(value / 1.1);
                        row.dedTax = value - row.dedSupply;
                        const sInput = tbody.querySelector(`input[data-month="${month}"][data-field="dedSupply"]`);
                        const tInput = tbody.querySelector(`input[data-month="${month}"][data-field="dedTax"]`);
                        if (sInput) sInput.value = formatCommaNumber(row.dedSupply);
                        if (tInput) tInput.value = formatCommaNumber(row.dedTax);
                    } else if (field === 'totTotal') {
                        row.totTotal = value;
                        row.totSupply = Math.round(value / 1.1);
                        row.totTax = value - row.totSupply;
                        const sInput = tbody.querySelector(`input[data-month="${month}"][data-field="totSupply"]`);
                        const tInput = tbody.querySelector(`input[data-month="${month}"][data-field="totTax"]`);
                        if (sInput) sInput.value = formatCommaNumber(row.totSupply);
                        if (tInput) tInput.value = formatCommaNumber(row.totTax);
                    } else if (field === 'dedSupply') {
                        row.dedSupply = value;
                        row.dedTax = Math.round(value * 0.1);
                        row.dedTotal = value + row.dedTax;
                        const tInput = tbody.querySelector(`input[data-month="${month}"][data-field="dedTax"]`);
                        const totInput = tbody.querySelector(`input[data-month="${month}"][data-field="dedTotal"]`);
                        if (tInput) tInput.value = formatCommaNumber(row.dedTax);
                        if (totInput) totInput.value = formatCommaNumber(row.dedTotal);
                    } else if (field === 'totSupply') {
                        row.totSupply = value;
                        row.totTax = Math.round(value * 0.1);
                        row.totTotal = value + row.totTax;
                        const tInput = tbody.querySelector(`input[data-month="${month}"][data-field="totTax"]`);
                        const totInput = tbody.querySelector(`input[data-month="${month}"][data-field="totTotal"]`);
                        if (tInput) tInput.value = formatCommaNumber(row.totTax);
                        if (totInput) totInput.value = formatCommaNumber(row.totTotal);
                    } else if (field === 'dedTax') {
                        row.dedTax = value;
                        row.dedTotal = (row.dedSupply || 0) + value;
                        const totInput = tbody.querySelector(`input[data-month="${month}"][data-field="dedTotal"]`);
                        if (totInput) totInput.value = formatCommaNumber(row.dedTotal);
                    } else if (field === 'totTax') {
                        row.totTax = value;
                        row.totTotal = (row.totSupply || 0) + value;
                        const totInput = tbody.querySelector(`input[data-month="${month}"][data-field="totTotal"]`);
                        if (totInput) totInput.value = formatCommaNumber(row.totTotal);
                    } else {
                        row[field] = value;
                    }

                    updateVatCalculations();
                    localStorage.setItem('vat_card_data', JSON.stringify(state.vatCardData));
                }
            });

            input.addEventListener('blur', e => {
                e.target.value = formatCommaNumber(parseCommaNumber(e.target.value));
            });
        });

        // 6. 초기화 버튼 이벤트 바인딩
        const resetBtn = document.getElementById('btn-reset-vat');
        if (resetBtn) {
            resetBtn.onclick = () => {
                if (confirm('모든 신용카드 매입 내역을 초기값으로 되돌리시겠습니까?')) {
                    localStorage.removeItem('vat_card_data');
                    state.vatCardData = JSON.parse(JSON.stringify(DEFAULT_VAT_CARD_DATA));
                    renderVatView();
                }
            };
        }
    }

    // ===== CSV 업로드 관련 함수 =====
    window.openCsvUploadModal = function(type) {
        const modal = document.getElementById('csv-upload-modal');
        const typeSelect = document.getElementById('csv-upload-type');
        const fileInput = document.getElementById('csv-file-input');
        const textInput = document.getElementById('csv-text-input');
        const errorEl = document.getElementById('csv-upload-error');
        
        if (modal) {
            if (typeSelect) {
                if (type === 'inventory') {
                    typeSelect.value = 'ext-purchase';
                } else if (type === 'nujen') {
                    typeSelect.value = 'nujen-purchase';
                } else if (type === 'ext-inv-add-purchase' || type === 'ext-inv-sales') {
                    typeSelect.value = type;
                } else {
                    typeSelect.value = type;
                }
            }
            if (fileInput) fileInput.value = '';
            if (textInput) textInput.value = '';
            if (errorEl) errorEl.style.display = 'none';
            modal.classList.add('active');
        }
    };

    function bindCsvUploadEvents() {
        const modal = document.getElementById('csv-upload-modal');
        const closeBtn = document.getElementById('csv-upload-modal-close');
        const fileInput = document.getElementById('csv-file-input');
        const textInput = document.getElementById('csv-text-input');
        const saveBtn = document.getElementById('btn-csv-upload-save');
        const errorEl = document.getElementById('csv-upload-error');
        const typeSelect = document.getElementById('csv-upload-type');
        const encodingSelect = document.getElementById('csv-upload-encoding');

        const clearBtn = document.getElementById('btn-csv-clear-all');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                const type = typeSelect ? typeSelect.value : '';
                const typeNames = {
                    'sales': '매출 내역',
                    'card': '카드매출 내역',
                    'purchases': '매입 내역',
                    'ext-purchase': 'ExT 기초/매입',
                    'ext-sales': 'ExT 당기/매출',
                    'nujen-purchase': '뉴진스 기초/매입',
                    'nujen-sales': '뉴진스 당기/매출',
                    'ext-inv-add-purchase': 'EXT 추가매입',
                    'ext-inv-sales': 'EXT 판매현황'
                };
                const keyNames = {
                    'sales': 'custom_sales_data',
                    'card': 'custom_card_sales_data',
                    'purchases': 'custom_purchase_data',
                    'ext-purchase': 'custom_ext_purchase_data',
                    'ext-sales': 'custom_ext_sales_data',
                    'nujen-purchase': 'custom_nujen_purchase_data',
                    'nujen-sales': 'custom_nujen_sales_data',
                    'ext-inv-add-purchase': 'custom_ext_inv_add_purchase_data',
                    'ext-inv-sales': 'custom_ext_inv_sales_data'
                };
                const name = typeNames[type] || '데이터';
                const key = keyNames[type];

                if (key && confirm(`선택된 [${name}] 업로드 데이터를 삭제하고 기본 데이터로 복원하시겠습니까?`)) {
                    localStorage.removeItem(key);
                    alert('초기화가 완료되었습니다. 페이지를 새로고침합니다.');
                    location.reload();
                }
            });
        }

        if (closeBtn && modal) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
            });
            modal.addEventListener('click', e => {
                if (e.target === e.currentTarget) {
                    modal.classList.remove('active');
                }
            });
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', async () => {
                errorEl.style.display = 'none';
                const type = typeSelect.value;
                const encoding = encodingSelect.value || 'EUC-KR';

                let csvText = '';
                if (fileInput && fileInput.files && fileInput.files.length > 0) {
                    const file = fileInput.files[0];
                    try {
                        csvText = await readUploadedFileAsText(file, encoding, type);
                    } catch (err) {
                        errorEl.textContent = '파일을 읽는 도중 오류가 발생했습니다: ' + err.message;
                        errorEl.style.display = 'block';
                        return;
                    }
                } else if (textInput && textInput.value.trim()) {
                    csvText = textInput.value;
                } else {
                    errorEl.textContent = 'CSV 파일을 선택하거나 텍스트를 입력해 주세요.';
                    errorEl.style.display = 'block';
                    return;
                }

                if (!csvText) {
                    errorEl.textContent = 'CSV 내용이 비어있습니다.';
                    errorEl.style.display = 'block';
                    return;
                }

                try {
                    processCsvTextAndMerge(type, csvText);
                    modal.classList.remove('active');
                    alert('성공적으로 등록되었습니다!\n\n※ 다른 사람에게 보낸 링크(모바일/외부)에도 반영하려면 바탕화면의 [결산 자동배포] 아이콘을 1회 실행해 주세요.');
                    
                    // Re-render
                    await loadData();
                    const activeNav = document.querySelector('.nav-item.active');
                    if (activeNav) {
                        const view = activeNav.getAttribute('data-view');
                        switchView(view);
                    } else {
                        location.reload();
                    }
                } catch (err) {
                    errorEl.textContent = 'CSV 파싱 및 등록 오류: ' + err.message;
                    errorEl.style.display = 'block';
                }
            });
        }
    }

    function readUploadedFileAsText(file, encoding, uploadType) {
        return new Promise((resolve, reject) => {
            const fileName = (file && file.name) ? file.name.toLowerCase() : '';
            const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');

            const reader = new FileReader();
            reader.onload = e => {
                const buffer = e.target.result;
                if (isExcel) {
                    if (typeof XLSX !== 'undefined') {
                        try {
                            const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array', cellDates: true, cellStyles: true });
                            let targetSheetName = workbook.SheetNames[0];
                            if (uploadType === 'twist-purchase' && workbook.SheetNames.length > 1) {
                                const remitSheets = workbook.SheetNames.filter(n => n.includes('송금내역') || n.includes('매입'));
                                targetSheetName = remitSheets.length > 0 ? remitSheets[remitSheets.length - 1] : workbook.SheetNames[workbook.SheetNames.length - 1];
                            } else if (uploadType === 'twist-sales' && workbook.SheetNames.length > 1) {
                                const twistSheet = workbook.SheetNames.find(n => n.toLowerCase() === 'sheet1' || n.toUpperCase().includes('TWIST') || n.includes('엑소젠'));
                                if (twistSheet) targetSheetName = twistSheet;
                            }
                            const worksheet = workbook.Sheets[targetSheetName];
                            const csv = sheetToVisibleCsv(worksheet);
                            resolve(csv);
                            return;
                        } catch (err) {
                            reject(new Error('엑셀 파일 읽기 실패: ' + err.message));
                            return;
                        }
                    } else {
                        reject(new Error('엑셀(.xlsx) 파일은 엑셀에서 [다른 이름으로 저장] -> [CSV]로 저장하시거나, 파일 내용을 복사하여 아래 텍스트 상자에 붙여넣어 주세요.'));
                        return;
                    }
                }

                const bytes = new Uint8Array(buffer);

                // 1. UTF-8 BOM 체크: EF BB BF
                if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
                    try {
                        const decoder = new TextDecoder('utf-8');
                        resolve(decoder.decode(buffer));
                        return;
                    } catch (err) {}
                }

                // 2. UTF-8 검증 디코딩 (오류 발생 시 EUC-KR로 자동 전환)
                try {
                    const decoderUtf8 = new TextDecoder('utf-8', { fatal: true });
                    const text = decoderUtf8.decode(buffer);
                    resolve(text);
                    return;
                } catch (err) {
                    // 유효한 UTF-8이 아닌 경우 한국어 EUC-KR/CP949 디코딩
                    try {
                        const decoderEuckr = new TextDecoder('euc-kr');
                        resolve(decoderEuckr.decode(buffer));
                        return;
                    } catch (e2) {}
                }

                // 3. 대체 디코더
                try {
                    const decoder = new TextDecoder(encoding || 'euc-kr');
                    resolve(decoder.decode(buffer));
                } catch (e) {
                    reject(e);
                }
            };
            reader.onerror = err => reject(err);
            reader.readAsArrayBuffer(file);
        });
    }

    function processCsvTextAndMerge(type, csvText) {
        const lines = parseCSVTextIntoLines(csvText);
        if (lines.length === 0) return;

        if (type === 'sales') {
            const newItems = [];
            let startRow = 0;
            for (let r = 0; r < Math.min(lines.length, 5); r++) {
                const headerLine = parseCSVLine(lines[r]);
                const firstVal = headerLine[0] ? headerLine[0].trim().replace(/^\ufeff/, '') : '';
                if (firstVal.includes('작성일자') || firstVal.includes('승인번호') || firstVal.includes('목록조회')) {
                    startRow = r + 1;
                } else if (/^\d{4}[-/]\d{2}[-/]\d{2}/.test(firstVal)) {
                    startRow = r;
                    break;
                }
            }

            for (let i = startRow; i < lines.length; i++) {
                const v = parseCSVLine(lines[i]);
                if (v.length < 15 || !v[0]) continue;
                const cleanDate = v[0].trim().replace(/^\ufeff/, '');
                if (!/^\d{4}[-/]\d{2}[-/]\d{2}/.test(cleanDate)) continue;
                newItems.push({
                    date: v[0],
                    approvalNo: v[1],
                    issueDate: v[2],
                    sendDate: v[3],
                    supplierBizNo: v[4],
                    supplierName: v[6],
                    supplierCeo: v[7],
                    buyerBizNo: v[9],
                    buyerName: v[11],
                    buyerCeo: v[12],
                    buyerAddr: v[13],
                    totalAmount: parseAmount(v[14]),
                    supplyAmount: parseAmount(v[15]),
                    taxAmount: parseAmount(v[16]),
                    classification: v[17],
                    type: v[18],
                    issueType: v[19],
                    note: v[20],
                    receiptType: v[21],
                    itemDate: v[25] || v[0],
                    itemName: v[26] || '',
                    itemSpec: v[27] || '',
                    itemQty: v[28] || '',
                    itemUnitPrice: v[29] || '',
                    itemSupply: v[30] || '',
                    itemTax: v[31] || ''
                });
            }

            if (newItems.length === 0) throw new Error('등록할 수 있는 매출 행이 없습니다. 형식에 맞춰 업로드해 주세요.');

            const approvalNos = new Set(newItems.map(item => item.approvalNo).filter(no => no));
            if (approvalNos.size > 0) {
                state.salesData = state.salesData.filter(item => !approvalNos.has(item.approvalNo));
            }
            state.salesData = state.salesData.concat(newItems);
            state.salesData.sort((a, b) => b.date.localeCompare(a.date));
            localStorage.setItem('custom_sales_data', JSON.stringify(state.salesData));

        } else if (type === 'purchases') {
            const newItems = [];
            let startRow = 0;
            for (let r = 0; r < Math.min(lines.length, 5); r++) {
                const headerLine = parseCSVLine(lines[r]);
                const firstVal = headerLine[0] ? headerLine[0].trim().replace(/^\ufeff/, '') : '';
                if (firstVal.includes('작성일자') || firstVal.includes('승인번호') || firstVal.includes('목록조회')) {
                    startRow = r + 1;
                } else if (/^\d{4}[-/]\d{2}[-/]\d{2}/.test(firstVal)) {
                    startRow = r;
                    break;
                }
            }

            for (let i = startRow; i < lines.length; i++) {
                const v = parseCSVLine(lines[i]);
                if (v.length < 15 || !v[0]) continue;
                const cleanDate = v[0].trim().replace(/^\ufeff/, '');
                if (!/^\d{4}[-/]\d{2}[-/]\d{2}/.test(cleanDate)) continue;
                newItems.push({
                    date: v[0],
                    approvalNo: v[1],
                    issueDate: v[2],
                    sendDate: v[3],
                    supplierBizNo: v[4],
                    supplierName: v[6],
                    supplierCeo: v[7],
                    supplierAddr: v[8],
                    buyerBizNo: v[9],
                    buyerName: v[11],
                    buyerCeo: v[12],
                    totalAmount: parseAmount(v[14]),
                    supplyAmount: parseAmount(v[15]),
                    taxAmount: parseAmount(v[16]),
                    classification: v[17],
                    type: v[18],
                    issueType: v[19],
                    note: v[20],
                    receiptType: v[21],
                    itemDate: v[25] || v[0],
                    itemName: v[26] || '',
                    itemSpec: v[27] || '',
                    itemQty: v[28] || '',
                    itemUnitPrice: v[29] || '',
                    itemSupply: v[30] || '',
                    itemTax: v[31] || ''
                });
            }

            if (newItems.length === 0) throw new Error('등록할 수 있는 매입 행이 없습니다. 형식에 맞춰 업로드해 주세요.');

            const approvalNos = new Set(newItems.map(item => item.approvalNo).filter(no => no));
            if (approvalNos.size > 0) {
                state.purchaseData = state.purchaseData.filter(item => !approvalNos.has(item.approvalNo));
            }
            state.purchaseData = state.purchaseData.concat(newItems);
            state.purchaseData.sort((a, b) => b.date.localeCompare(a.date));
            localStorage.setItem('custom_purchase_data', JSON.stringify(state.purchaseData));

        } else if (type === 'card') {
            const newItems = [];
            let startRow = 0;
            for (let r = 0; r < Math.min(lines.length, 30); r++) {
                const headerLine = parseCSVLine(lines[r]);
                if (headerLine.some(col => (col || '').includes('거래일자') || (col || '').includes('거래합계'))) {
                    startRow = r + 1;
                    break;
                }
            }

            for (let i = startRow; i < lines.length; i++) {
                const v = parseCSVLine(lines[i]);
                if (!v || !v[0]) continue;
                const rawDate = String(v[0]).trim().replace(/^\ufeff/, '');

                // 카드사, 조회일, 거래일자 등 메타/헤더/합계 행 제외
                if (['카드사', '조회일', '거래일자', '총계', '소계', '합계', '일별 승인내역', '일별승인내역', '회원ID', '가맹점'].some(kw => rawDate.includes(kw))) {
                    continue;
                }

                // 날짜 형식 검증 (YYYY-MM-DD, YYYY.MM.DD, YYYY/MM/DD, YYYYMMDD)
                let cleanDate = rawDate;
                if (/^\d{4}[./-]\d{1,2}[./-]\d{1,2}/.test(cleanDate)) {
                    const parts = cleanDate.split(/[./-]/);
                    cleanDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
                } else if (/^\d{8}$/.test(cleanDate)) {
                    cleanDate = `${cleanDate.slice(0, 4)}-${cleanDate.slice(4, 6)}-${cleanDate.slice(6, 8)}`;
                } else {
                    continue;
                }

                newItems.push({
                    date: cleanDate,
                    totalAmount: parseAmount(v[1]),
                    totalCount: parseInt(v[2]) || 0,
                    approvedAmount: parseAmount(v[3]),
                    approvedCount: parseInt(v[4]) || 0,
                    cancelledAmount: parseAmount(v[5]),
                    cancelledCount: parseInt(v[6]) || 0
                });
            }

            if (newItems.length === 0) throw new Error('등록할 수 있는 유효한 카드매출 행이 없습니다. 날짜 및 거래 내역 형식을 확인해 주세요.');

            // 기존 카드매출 데이터에서도 비정상 헤더/메타 행 정제
            state.cardSalesData = state.cardSalesData.filter(item => {
                if (!item || !item.date) return false;
                const d = String(item.date).trim().replace(/^\ufeff/, '');
                if (['카드사', '조회일', '거래일자', '총계', '소계', '합계', '일별 승인내역', '회원ID', '가맹점'].some(kw => d.includes(kw))) return false;
                return /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(d) || /^\d{8}$/.test(d);
            });

            const dates = new Set(newItems.map(item => item.date));
            state.cardSalesData = state.cardSalesData.filter(item => !dates.has(item.date));
            state.cardSalesData = state.cardSalesData.concat(newItems);
            state.cardSalesData.sort((a, b) => b.date.localeCompare(a.date));
            localStorage.setItem('custom_card_sales_data', JSON.stringify(state.cardSalesData));

        } else if (type === 'ext-purchase') {
            const newItems = [];
            let startRow = 1;
            for (let r = 0; r < Math.min(lines.length, 5); r++) {
                const headerLine = parseCSVLine(lines[r]);
                if (headerLine.includes('일자-No.') || headerLine.includes('공급처')) {
                    startRow = r + 1;
                    break;
                }
            }

            for (let i = startRow; i < lines.length; i++) {
                const v = parseCSVLine(lines[i]);
                if (!v[0] || v[0].startsWith('총합계')) continue;
                newItems.push({
                    dateNo: v[0],
                    supplier: v[1],
                    code: normalizeExtCode(v[2]),
                    name: v[3],
                    qty: parseInt(v[4]) || 0,
                    unitPrice: parseAmount(v[5]),
                    supplyAmount: parseAmount(v[6]),
                    taxAmount: parseAmount(v[7]),
                    totalAmount: parseAmount(v[6]) + parseAmount(v[7])
                });
            }

            if (newItems.length === 0) throw new Error('등록할 수 있는 ExT 구매현황 행이 없습니다.');

            newItems.forEach(newItem => {
                state.extPurchaseData = state.extPurchaseData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code));
            });
            state.extPurchaseData = state.extPurchaseData.concat(newItems);
            state.extPurchaseData.sort((a, b) => b.dateNo.localeCompare(a.dateNo));
            localStorage.setItem('custom_ext_purchase_data', JSON.stringify(state.extPurchaseData));

        } else if (type === 'ext-sales') {
            const newItems = [];
            let extSalesDateIdx = 0, extSalesBuyerIdx = 1, extSalesQtyIdx = 2, extSalesPriceIdx = 3, extSalesSupplyIdx = 4, extSalesTaxIdx = 5, extSalesTotalIdx = 6, extSalesCodeIdx = 7, extSalesNameIdx = 8, extSalesCollectionIdx = -1;
            let startRow = 2;

            for (let r = 0; r < Math.min(lines.length, 5); r++) {
                const headers = parseCSVLine(lines[r]);
                if (headers.includes('일자-No.') || headers.includes('거래처명')) {
                    startRow = r + 1;
                    extSalesDateIdx = headers.indexOf('일자-No.');
                    extSalesBuyerIdx = headers.indexOf('거래처명');
                    extSalesCollectionIdx = headers.indexOf('수금일');
                    extSalesQtyIdx = headers.indexOf('수량');
                    extSalesPriceIdx = headers.indexOf('단가');
                    extSalesSupplyIdx = headers.indexOf('공급가액');
                    extSalesTaxIdx = headers.indexOf('부가세');
                    extSalesTotalIdx = headers.indexOf('합계');
                    extSalesCodeIdx = headers.indexOf('품목코드');
                    extSalesNameIdx = headers.indexOf('품목명(규격)');
                    break;
                }
            }

            if (extSalesDateIdx === -1) extSalesDateIdx = 0;
            if (extSalesBuyerIdx === -1) extSalesBuyerIdx = 1;
            if (extSalesQtyIdx === -1) extSalesQtyIdx = extSalesCollectionIdx !== -1 ? 3 : 2;
            if (extSalesPriceIdx === -1) extSalesPriceIdx = extSalesCollectionIdx !== -1 ? 4 : 3;
            if (extSalesSupplyIdx === -1) extSalesSupplyIdx = extSalesCollectionIdx !== -1 ? 5 : 4;
            if (extSalesTaxIdx === -1) extSalesTaxIdx = extSalesCollectionIdx !== -1 ? 6 : 5;
            if (extSalesTotalIdx === -1) extSalesTotalIdx = extSalesCollectionIdx !== -1 ? 7 : 6;
            if (extSalesCodeIdx === -1) extSalesCodeIdx = extSalesCollectionIdx !== -1 ? 8 : 7;
            if (extSalesNameIdx === -1) extSalesNameIdx = extSalesCollectionIdx !== -1 ? 9 : 8;

            for (let i = startRow; i < lines.length; i++) {
                const v = parseCSVLine(lines[i]);
                if (!v[0] || v[0].startsWith('총합계')) continue;
                newItems.push({
                    dateNo: v[extSalesDateIdx] || '',
                    buyer: v[extSalesBuyerIdx] || '',
                    collectionDate: extSalesCollectionIdx !== -1 ? (v[extSalesCollectionIdx] || '') : '',
                    qty: parseInt(v[extSalesQtyIdx]) || 0,
                    unitPrice: parseAmount(v[extSalesPriceIdx]),
                    supplyAmount: parseAmount(v[extSalesSupplyIdx]),
                    taxAmount: parseAmount(v[extSalesTaxIdx]),
                    totalAmount: parseAmount(v[extSalesTotalIdx]),
                    code: normalizeExtCode(v[extSalesCodeIdx]),
                    name: v[extSalesNameIdx] || ''
                });
            }

            if (newItems.length === 0) throw new Error('등록할 수 있는 ExT 판매현황 행이 없습니다.');

            newItems.forEach(newItem => {
                state.extSalesData = state.extSalesData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code));
            });
            state.extSalesData = state.extSalesData.concat(newItems);
            state.extSalesData.sort((a, b) => b.dateNo.localeCompare(a.dateNo));
            localStorage.setItem('custom_ext_sales_data', JSON.stringify(state.extSalesData));

        } else if (type === 'nujen-purchase') {
            const newItems = [];
            let startRow = 2;
            for (let r = 0; r < Math.min(lines.length, 5); r++) {
                const headerLine = parseCSVLine(lines[r]);
                if (headerLine.includes('일자-No.') || headerLine.includes('공급처')) {
                    startRow = r + 1;
                    break;
                }
            }

            for (let i = startRow; i < lines.length; i++) {
                const v = parseCSVLine(lines[i]);
                if (!v[0] || v[0].startsWith('총합계') || v[0].startsWith('총계') || v[0].includes('오후')) continue;
                newItems.push({
                    dateNo: v[0],
                    supplier: v[1],
                    code: v[3],
                    name: v[4],
                    qty: parseInt(v[5]) || 0,
                    unitPrice: parseAmount(v[6]),
                    supplyAmount: parseAmount(v[7]),
                    taxAmount: parseAmount(v[8]),
                    totalAmount: parseAmount(v[9])
                });
            }

            if (newItems.length === 0) throw new Error('등록할 수 있는 뉴진스 제품 구매현황 행이 없습니다.');

            newItems.forEach(newItem => {
                state.nujenPurchaseData = state.nujenPurchaseData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code));
            });
            state.nujenPurchaseData = state.nujenPurchaseData.concat(newItems);
            state.nujenPurchaseData.sort((a, b) => b.dateNo.localeCompare(a.dateNo));
            localStorage.setItem('custom_nujen_purchase_data', JSON.stringify(state.nujenPurchaseData));

        } else if (type === 'nujen-sales') {
            const newItems = [];
            let startRow = 1;
            for (let r = 0; r < Math.min(lines.length, 5); r++) {
                const headerLine = parseCSVLine(lines[r]);
                if (headerLine.includes('일자-No.') || headerLine.includes('거래처')) {
                    startRow = r + 1;
                    break;
                }
            }

            for (let i = startRow; i < lines.length; i++) {
                const v = parseCSVLine(lines[i]);
                if (!v[0] || v[0].startsWith('총합계') || v[0].startsWith('총계') || v[0].includes('오후')) continue;
                newItems.push({
                    dateNo: v[0],
                    buyer: v[1],
                    qty: parseInt(v[2]) || 0,
                    unitPrice: parseAmount(v[3]),
                    supplyAmount: parseAmount(v[4]),
                    taxAmount: parseAmount(v[5]),
                    totalAmount: parseAmount(v[6]),
                    code: v[7],
                    name: v[8]
                });
            }

            if (newItems.length === 0) throw new Error('등록할 수 있는 뉴진스 제품 판매현황 행이 없습니다.');

            newItems.forEach(newItem => {
                state.nujenSalesData = state.nujenSalesData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code));
            });
            state.nujenSalesData = state.nujenSalesData.concat(newItems);
            state.nujenSalesData.sort((a, b) => b.dateNo.localeCompare(a.dateNo));
            localStorage.setItem('custom_nujen_sales_data', JSON.stringify(state.nujenSalesData));
        } else if (type === 'ext-inv-add-purchase') {
            const newItems = parseExtInvAddPurchaseCSV(csvText);

            if (newItems.length === 0) throw new Error('등록할 수 있는 EXT 매입현황 행이 없습니다. 양식에 맞춰 업로드해 주세요.');

            newItems.forEach(newItem => {
                state.extInvAddPurchaseData = state.extInvAddPurchaseData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code && (item.spec || '') === (newItem.spec || '') && item.qty === newItem.qty && item.supplyAmount === newItem.supplyAmount));
            });
            state.extInvAddPurchaseData = state.extInvAddPurchaseData.concat(newItems);
            state.extInvAddPurchaseData.sort(compareNgsDateDesc);
            localStorage.setItem('custom_ext_inv_add_purchase_data', JSON.stringify(state.extInvAddPurchaseData));

        } else if (type === 'ext-inv-sales') {
            const newItems = parseExtInvSalesCSV(csvText);

            if (newItems.length === 0) throw new Error('등록할 수 있는 EXT 판매현황 행이 없습니다. 양식에 맞춰 업로드해 주세요.');

            newItems.forEach(newItem => {
                const newDateNo = (newItem.dateNo || '').trim();
                const newCode = normalizeExtCode(newItem.code);
                state.extInvSalesData = state.extInvSalesData.filter(item => !((item.dateNo || '').trim() === newDateNo && normalizeExtCode(item.code) === newCode && (item.qty || 0) === (newItem.qty || 0) && (item.supplyAmount || 0) === (newItem.supplyAmount || 0)));
            });
            state.extInvSalesData = state.extInvSalesData.concat(newItems);
            state.extInvSalesData.sort((a, b) => (b.dateNo || '').localeCompare(a.dateNo || ''));
            localStorage.setItem('custom_ext_inv_sales_data', JSON.stringify(state.extInvSalesData));
        } else if (type === 'ngs-inv-purchase') {
            const newItems = parseNgsInvPurchaseCSV(csvText);

            if (newItems.length === 0) throw new Error('등록할 수 있는 NGS 매입 행이 없습니다. 양식에 맞춰 업로드해 주세요.');

            newItems.forEach(newItem => {
                state.ngsInvPurchaseData = state.ngsInvPurchaseData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code && item.qty === newItem.qty && item.supplyAmount === newItem.supplyAmount));
            });
            state.ngsInvPurchaseData = state.ngsInvPurchaseData.concat(newItems);
            state.ngsInvPurchaseData.sort(compareNgsDateDesc);
            localStorage.setItem('custom_ngs_inv_purchase_data', JSON.stringify(state.ngsInvPurchaseData));
        } else if (type === 'ngs-inv-sales') {
            const newItems = parseNgsInvSalesCSV(csvText);

            if (newItems.length === 0) throw new Error('등록할 수 있는 NGS 판매 행이 없습니다. 양식에 맞춰 업로드해 주세요.');

            newItems.forEach(newItem => {
                state.ngsInvSalesData = state.ngsInvSalesData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code && item.qty === newItem.qty && item.supplyAmount === newItem.supplyAmount));
            });
            state.ngsInvSalesData = state.ngsInvSalesData.concat(newItems);
            state.ngsInvSalesData.sort(compareNgsDateDesc);
            localStorage.setItem('custom_ngs_inv_sales_data', JSON.stringify(state.ngsInvSalesData));
        } else if (type === 'twist-purchase') {
            const newItems = parseTwistPurchaseCSV(csvText);

            if (newItems.length === 0) throw new Error('등록할 수 있는 TWIST 매입 행이 없습니다. 양식에 맞춰 업로드해 주세요.');

            newItems.forEach(newItem => {
                state.twistPurchaseData = state.twistPurchaseData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code && item.qty === newItem.qty && item.totalAmount === newItem.totalAmount));
            });
            state.twistPurchaseData = state.twistPurchaseData.concat(newItems);
            state.twistPurchaseData.sort(compareNgsDateDesc);
            localStorage.setItem('custom_twist_purchase_data', JSON.stringify(state.twistPurchaseData));
        } else if (type === 'twist-sales') {
            const newItems = parseTwistSalesCSV(csvText);

            if (newItems.length === 0) throw new Error('등록할 수 있는 TWIST 판매 행이 없습니다. 양식에 맞춰 업로드해 주세요.');

            newItems.forEach(newItem => {
                state.twistSalesData = state.twistSalesData.filter(item => !(item.dateNo === newItem.dateNo && item.code === newItem.code && item.qty === newItem.qty && item.supplyAmount === newItem.supplyAmount));
            });
            state.twistSalesData = state.twistSalesData.concat(newItems);
            state.twistSalesData.sort(compareNgsDateDesc);
            localStorage.setItem('custom_twist_sales_data', JSON.stringify(state.twistSalesData));
        }
    }

    // ===== 실시간 공유 데이터 처리 (URL 동기화) =====
    function encodeShareData() {
        const shareObj = {
            vat: state.vatCardData,
            labor: state.fixedLaborData,
            office: state.fixedOfficeData,
            vendor: state.fixedVendorData,
            people: state.fixedLaborPeople,
            offCols: state.fixedOfficeColumns,
            venCols: state.fixedVendorColumns,
            extSales: state.extInvSalesData,
            extAddPurchase: state.extInvAddPurchaseData,
            ngsPurchase: state.ngsInvPurchaseData,
            ngsSales: state.ngsInvSalesData,
            twistPurchase: state.twistPurchaseData,
            twistSales: state.twistSalesData
        };
        const jsonStr = JSON.stringify(shareObj);
        const encoded = btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (match, p1) => {
            return String.fromCharCode('0x' + p1);
        }));
        return encoded;
    }

    function decodeShareData(encodedStr) {
        try {
            const decodedStr = decodeURIComponent(Array.prototype.map.call(atob(encodedStr), c => {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(decodedStr);
        } catch (e) {
            console.error('공유 데이터 디코딩 실패:', e);
            return null;
        }
    }

    function applySharedDataFromUrl() {
        let hash = window.location.hash || '';
        let encoded = '';
        if (hash.startsWith('#share=')) {
            encoded = hash.slice(7);
        } else {
            const params = new URLSearchParams(window.location.search);
            encoded = params.get('share') || '';
        }

        if (!encoded) return false;

        const shared = decodeShareData(encoded);
        if (!shared) return false;

        let modified = false;

        if (Array.isArray(shared.vat) && shared.vat.length > 0) {
            state.vatCardData = shared.vat;
            localStorage.setItem('vat_card_data', JSON.stringify(state.vatCardData));
            modified = true;
        }
        if (Array.isArray(shared.labor) && shared.labor.length > 0) {
            state.fixedLaborData = shared.labor;
            localStorage.setItem('fixed_labor_data', JSON.stringify(state.fixedLaborData));
            modified = true;
        }
        if (Array.isArray(shared.office) && shared.office.length > 0) {
            state.fixedOfficeData = shared.office;
            localStorage.setItem('fixed_office_data', JSON.stringify(state.fixedOfficeData));
            modified = true;
        }
        if (Array.isArray(shared.vendor) && shared.vendor.length > 0) {
            state.fixedVendorData = shared.vendor;
            localStorage.setItem('fixed_vendor_data', JSON.stringify(state.fixedVendorData));
            modified = true;
        }
        if (Array.isArray(shared.people) && shared.people.length > 0) {
            state.fixedLaborPeople = shared.people;
            localStorage.setItem('fixed_labor_people', JSON.stringify(state.fixedLaborPeople));
            modified = true;
        }
        if (Array.isArray(shared.offCols) && shared.offCols.length > 0) {
            state.fixedOfficeColumns = shared.offCols;
            localStorage.setItem('fixed_office_columns', JSON.stringify(state.fixedOfficeColumns));
            modified = true;
        }
        if (Array.isArray(shared.venCols) && shared.venCols.length > 0) {
            state.fixedVendorColumns = shared.venCols;
            localStorage.setItem('fixed_vendor_columns', JSON.stringify(state.fixedVendorColumns));
            modified = true;
        }
        if (Array.isArray(shared.extSales) && shared.extSales.length > 0) {
            state.extInvSalesData = shared.extSales;
            localStorage.setItem('custom_ext_inv_sales_data', JSON.stringify(state.extInvSalesData));
            modified = true;
        }
        if (Array.isArray(shared.extAddPurchase) && shared.extAddPurchase.length > 0) {
            state.extInvAddPurchaseData = shared.extAddPurchase;
            localStorage.setItem('custom_ext_inv_add_purchase_data', JSON.stringify(state.extInvAddPurchaseData));
            modified = true;
        }
        if (Array.isArray(shared.ngsPurchase) && shared.ngsPurchase.length > 0) {
            state.ngsInvPurchaseData = [...shared.ngsPurchase].sort(compareNgsDateDesc);
            localStorage.setItem('custom_ngs_inv_purchase_data', JSON.stringify(state.ngsInvPurchaseData));
            modified = true;
        }
        if (Array.isArray(shared.ngsSales) && shared.ngsSales.length > 0) {
            state.ngsInvSalesData = [...shared.ngsSales].sort(compareNgsDateDesc);
            localStorage.setItem('custom_ngs_inv_sales_data', JSON.stringify(state.ngsInvSalesData));
            modified = true;
        }
        if (Array.isArray(shared.twistPurchase) && shared.twistPurchase.length > 0) {
            state.twistPurchaseData = [...shared.twistPurchase].sort(compareNgsDateDesc);
            localStorage.setItem('custom_twist_purchase_data', JSON.stringify(state.twistPurchaseData));
            modified = true;
        }
        if (Array.isArray(shared.twistSales) && shared.twistSales.length > 0) {
            state.twistSalesData = [...shared.twistSales].sort(compareNgsDateDesc);
            localStorage.setItem('custom_twist_sales_data', JSON.stringify(state.twistSalesData));
            modified = true;
        }

        if (modified) {
            setTimeout(() => {
                showToast('🔗 공유받은 최신 결산 데이터(신용카드 매입, 고정지출 및 EXT 재고 현황)가 완벽하게 적용되었습니다!');
            }, 800);
        }
        return modified;
    }

    function setupShareButton() {
        const btn = document.getElementById('btn-share-link');
        if (!btn) return;
        btn.addEventListener('click', async () => {
            try {
                const cleanUrl = `${window.location.origin}${window.location.pathname}`;
                
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(cleanUrl);
                } else {
                    const input = document.createElement('textarea');
                    input.value = cleanUrl;
                    document.body.appendChild(input);
                    input.select();
                    document.execCommand('copy');
                    document.body.removeChild(input);
                }
                
                showToast('✅ 깔끔한 결산 공유 링크가 복사되었습니다! 카톡에 바로 붙여넣기(Ctrl+V)하세요.');
            } catch (err) {
                alert('링크 복사 실패: ' + err.message);
            }
        });
    }

    // ===== 엑셀(.xlsx) 다운로드 엔진 =====
    function getExportDateStamp() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        return `${y}${m}${d}`;
    }

    function getDisplayWidth(val) {
        if (val === null || val === undefined) return 0;
        const str = String(val);
        let w = 0;
        for (let i = 0; i < str.length; i++) {
            const code = str.charCodeAt(i);
            w += (code > 127) ? 2 : 1;
        }
        return w;
    }

    function createExcelSheet(aoa, pctColIndices = []) {
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        const pctSet = new Set(pctColIndices);
        const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');

        for (let r = range.s.r + 1; r <= range.e.r; r++) {
            for (let c = range.s.c; c <= range.e.c; c++) {
                const addr = XLSX.utils.encode_cell({ r, c });
                const cell = ws[addr];
                if (!cell || cell.t !== 'n') continue;
                cell.z = pctSet.has(c) ? '0.0%' : '#,##0';
            }
        }

        const colWidths = [];
        for (let c = range.s.c; c <= range.e.c; c++) {
            let maxW = 8;
            for (let r = range.s.r; r <= range.e.r; r++) {
                const raw = aoa[r] && aoa[r][c] !== undefined ? aoa[r][c] : '';
                let displayVal = raw;
                if (typeof raw === 'number') {
                    displayVal = pctSet.has(c) ? `${(raw * 100).toFixed(1)}%` : raw.toLocaleString();
                }
                const w = getDisplayWidth(displayVal);
                if (w > maxW) maxW = w;
            }
            colWidths.push({ wch: Math.min(Math.max(maxW + 3, 10), 46) });
        }
        ws['!cols'] = colWidths;
        return ws;
    }

    function buildDashboardSummarySheet() {
        const isQuarterly = state.currentPeriod === 'quarterly';
        const filterYear = (state.currentPeriod === 'yearly' && state.selectedSubPeriod) ? state.selectedSubPeriod : null;
        const bucketSet = new Set();
        const getKey = isQuarterly ? getQuarter : getMonth;
        const addBucket = (dateStr) => {
            const k = getKey(dateStr);
            if (!k) return;
            if (filterYear && !k.startsWith(`${filterYear}-`)) return;
            bucketSet.add(k);
        };

        state.salesData.forEach(r => addBucket(r.date));
        state.cardSalesData.forEach(r => addBucket(r.date));
        state.purchaseData.forEach(r => addBucket(r.date));
        const sortedKeys = [...bucketSet].sort();

        const salesByKey = {};
        const cardByKey = {};
        const purchasesByKey = {};
        sortedKeys.forEach(k => { salesByKey[k] = 0; cardByKey[k] = 0; purchasesByKey[k] = 0; });

        state.salesData.forEach(r => { const k = getKey(r.date); if (k && k in salesByKey) salesByKey[k] += (r.totalAmount || 0); });
        state.cardSalesData.forEach(r => { const k = getKey(r.date); if (k && k in cardByKey) cardByKey[k] += (r.totalAmount || 0); });
        state.purchaseData.forEach(r => { const k = getKey(r.date); if (k && k in purchasesByKey) purchasesByKey[k] += (r.totalAmount || 0); });

        const rows = sortedKeys.map(k => {
            const label = isQuarterly ? `${k.split('-Q')[0]}년 ${k.split('-Q')[1]}분기` : `${k.split('-')[0]}년 ${parseInt(k.split('-')[1], 10)}월`;
            const sales = salesByKey[k] || 0;
            const card = cardByKey[k] || 0;
            const totalSales = sales + card;
            const purchases = purchasesByKey[k] || 0;
            const profit = totalSales - purchases;
            const ratio = totalSales !== 0 ? (profit / totalSales) : 0;
            return { label, sales, card, totalSales, purchases, profit, ratio };
        }).reverse();

        const aoa = [['구분', '세금계산서 매출', '카드매출', '총 판매 매출액 (A)', '매입 원가 (B)', '영업 이익 (A - B)', '이익률']];
        rows.forEach(d => {
            aoa.push([d.label, d.sales, d.card, d.totalSales, d.purchases, d.profit, d.ratio]);
        });

        const totSales = rows.reduce((s, d) => s + d.sales, 0);
        const totCard = rows.reduce((s, d) => s + d.card, 0);
        const totCombined = totSales + totCard;
        const totPurchases = rows.reduce((s, d) => s + d.purchases, 0);
        const totProfit = totCombined - totPurchases;
        const totRatio = totCombined !== 0 ? (totProfit / totCombined) : 0;
        aoa.push(['전체 합계', totSales, totCard, totCombined, totPurchases, totProfit, totRatio]);

        return createExcelSheet(aoa, [6]);
    }

    function buildOperatingProfitSheet() {
        const months = new Set();
        state.salesData.forEach(r => { const m = getMonth(r.date); if (m) months.add(m); });
        state.cardSalesData.forEach(r => { const m = getMonth(r.date); if (m) months.add(m); });
        state.purchaseData.forEach(r => { const m = getMonth(r.date); if (m) months.add(m); });
        (state.fixedLaborData || []).forEach(r => {
            if (r.month) {
                const match = r.month.match(/(\d+)년\s+(\d+)월/);
                if (match) months.add(`${match[1]}-${String(match[2]).padStart(2, '0')}`);
                else if (r.month.includes('-')) months.add(r.month);
            }
        });
        (state.fixedOfficeData || []).forEach(r => { if (r.month) months.add(r.month); });
        (state.fixedVendorData || []).forEach(r => { if (r.month) months.add(r.month); });
        const sortedMonths = [...months].sort();

        let monthly = sortedMonths.map(m => {
            let salesSupply = 0;
            state.salesData.forEach(r => { if (getMonth(r.date) === m) salesSupply += (r.supplyAmount || 0); });
            let cardSupply = 0;
            state.cardSalesData.forEach(r => {
                if (getMonth(r.date) === m) {
                    const tax = Math.round((r.totalAmount || 0) / 11);
                    cardSupply += ((r.totalAmount || 0) - tax);
                }
            });
            const totalSales = salesSupply + cardSupply;
            let purchaseSupply = 0;
            state.purchaseData.forEach(r => { if (getMonth(r.date) === m) purchaseSupply += (r.supplyAmount || 0); });

            const grossProfit = totalSales - purchaseSupply;
            const fixed = getMonthlyFixedExpenses(m);
            const netProfit = grossProfit - fixed.total;
            const profitRate = totalSales !== 0 ? (netProfit / totalSales) : 0;
            const mParts = m.split('-');
            const label = `${m} (${parseInt(mParts[1], 10)}월)`;
            return { monthKey: m, label, totalSales, purchaseSupply, grossProfit, labor: fixed.labor, office: fixed.office, vendor: fixed.vendor, fixedTotal: fixed.total, netProfit, profitRate };
        });

        if (state.currentPeriod === 'yearly' && state.selectedSubPeriod) {
            monthly = monthly.filter(d => d.monthKey.startsWith(`${state.selectedSubPeriod}-`));
        } else if (state.currentPeriod === 'monthly' && state.selectedSubPeriod) {
            monthly = monthly.filter(d => d.monthKey === state.selectedSubPeriod);
        } else if (state.currentPeriod === 'quarterly' && state.selectedSubPeriod) {
            monthly = monthly.filter(d => {
                const parts = d.monthKey.split('-');
                const q = Math.ceil(parseInt(parts[1], 10) / 3);
                return `${parts[0]}-Q${q}` === state.selectedSubPeriod;
            });
        }

        const aoa = [['구분', '총매출 (A)', '매입원가 (B)', '매출이익 (A-B)', '인건비', '사무실고정비', '거래처고정비', '고정지출 (C)', '영업순이익 (A-B-C)', '순이익률', '상태']];
        [...monthly].reverse().forEach(d => {
            aoa.push([d.label, d.totalSales, d.purchaseSupply, d.grossProfit, d.labor, d.office, d.vendor, d.fixedTotal, d.netProfit, d.profitRate, d.netProfit >= 0 ? '흑자' : '적자']);
        });

        const gSales = monthly.reduce((s, d) => s + d.totalSales, 0);
        const gPurchases = monthly.reduce((s, d) => s + d.purchaseSupply, 0);
        const gGross = gSales - gPurchases;
        const gLabor = monthly.reduce((s, d) => s + d.labor, 0);
        const gOffice = monthly.reduce((s, d) => s + d.office, 0);
        const gVendor = monthly.reduce((s, d) => s + d.vendor, 0);
        const gFixed = gLabor + gOffice + gVendor;
        const gNet = gGross - gFixed;
        const gRate = gSales !== 0 ? (gNet / gSales) : 0;
        aoa.push(['선택 기간 합계', gSales, gPurchases, gGross, gLabor, gOffice, gVendor, gFixed, gNet, gRate, gNet >= 0 ? '총 흑자' : '총 적자']);

        return createExcelSheet(aoa, [9]);
    }

    function buildSalesSheet(ignoreSearch = false) {
        const data = getFilteredData(state.salesData);
        const searchTerm = ignoreSearch ? '' : ((document.getElementById('sales-search') || {}).value || '').trim().toLowerCase();
        const filtered = searchTerm
            ? data.filter(r =>
                (r.buyerName && r.buyerName.toLowerCase().includes(searchTerm)) ||
                (r.itemName && r.itemName.toLowerCase().includes(searchTerm)))
            : data;

        const aoa = [['작성일자', '거래처(공급받는자)', '품목명', '합계금액', '공급가액', '세액', '분류']];
        let totAmt = 0, totSup = 0, totTax = 0;
        filtered.forEach(r => {
            totAmt += (r.totalAmount || 0);
            totSup += (r.supplyAmount || 0);
            totTax += (r.taxAmount || 0);
            aoa.push([r.date || '', r.buyerName || '', r.itemName || '', r.totalAmount || 0, r.supplyAmount || 0, r.taxAmount || 0, r.classification || '일반']);
        });
        aoa.push([`합계 (${filtered.length}건)`, '', '', totAmt, totSup, totTax, '']);
        return createExcelSheet(aoa);
    }

    function buildCardSalesSheet() {
        const data = getFilteredData(state.cardSalesData);
        const aoa = [['거래일자', '거래합계', '거래건수', '승인소계', '승인건수', '취소소계', '취소건수']];
        let totAmt = 0, totCnt = 0, appAmt = 0, appCnt = 0, canAmt = 0, canCnt = 0;
        data.forEach(r => {
            totAmt += (r.totalAmount || 0);
            totCnt += (r.totalCount || 0);
            appAmt += (r.approvedAmount || 0);
            appCnt += (r.approvedCount || 0);
            canAmt += (r.cancelledAmount || 0);
            canCnt += (r.cancelledCount || 0);
            aoa.push([r.date || '', r.totalAmount || 0, r.totalCount || 0, r.approvedAmount || 0, r.approvedCount || 0, r.cancelledAmount || 0, r.cancelledCount || 0]);
        });
        aoa.push([`합계 (${data.length}일)`, totAmt, totCnt, appAmt, appCnt, canAmt, canCnt]);
        return createExcelSheet(aoa);
    }

    function buildPurchasesSheet(ignoreSearch = false) {
        const data = getFilteredData(state.purchaseData);
        const searchTerm = ignoreSearch ? '' : ((document.getElementById('purchases-search') || {}).value || '').trim().toLowerCase();
        const filtered = searchTerm
            ? data.filter(r =>
                (r.supplierName && r.supplierName.toLowerCase().includes(searchTerm)) ||
                (r.itemName && r.itemName.toLowerCase().includes(searchTerm)))
            : data;

        const aoa = [['작성일자', '거래처(공급자)', '품목명', '합계금액', '공급가액', '세액', '분류']];
        let totAmt = 0, totSup = 0, totTax = 0;
        filtered.forEach(r => {
            totAmt += (r.totalAmount || 0);
            totSup += (r.supplyAmount || 0);
            totTax += (r.taxAmount || 0);
            aoa.push([r.date || '', r.supplierName || '', r.itemName || '', r.totalAmount || 0, r.supplyAmount || 0, r.taxAmount || 0, r.classification || '일반']);
        });
        aoa.push([`합계 (${filtered.length}건)`, '', '', totAmt, totSup, totTax, '']);
        return createExcelSheet(aoa);
    }

    function getFilteredVatCardList() {
        if (state.currentPeriod === 'all' || !state.selectedSubPeriod) return state.vatCardData || [];
        return (state.vatCardData || []).filter(row => {
            if (state.currentPeriod === 'yearly') return row.month && row.month.substring(0, 4) === state.selectedSubPeriod;
            if (state.currentPeriod === 'monthly') return row.month === state.selectedSubPeriod;
            if (state.currentPeriod === 'quarterly') {
                const monthNum = parseInt(row.month.substring(5, 7), 10);
                const q = Math.ceil(monthNum / 3);
                return `${row.month.substring(0, 4)}-Q${q}` === state.selectedSubPeriod;
            }
            return true;
        });
    }

    function buildVatCardSheet() {
        const active = getFilteredVatCardList();
        const aoa = [['거래년월', '공제대상 건수', '공제대상 공급가액', '공제대상 세액', '공제대상 합계', '전체 건수', '전체 공급가액', '전체 세액', '전체 합계']];
        let dCnt = 0, dSup = 0, dTax = 0, dTot = 0;
        let tCnt = 0, tSup = 0, tTax = 0, tTot = 0;
        active.forEach(r => {
            const dedTot = (r.dedSupply || 0) + (r.dedTax || 0);
            const totTot = (r.totSupply || 0) + (r.totTax || 0);
            dCnt += (r.dedCount || 0); dSup += (r.dedSupply || 0); dTax += (r.dedTax || 0); dTot += dedTot;
            tCnt += (r.totCount || 0); tSup += (r.totSupply || 0); tTax += (r.totTax || 0); tTot += totTot;
            aoa.push([r.month || '', r.dedCount || 0, r.dedSupply || 0, r.dedTax || 0, dedTot, r.totCount || 0, r.totSupply || 0, r.totTax || 0, totTot]);
        });
        aoa.push(['합계', dCnt, dSup, dTax, dTot, tCnt, tSup, tTax, tTot]);
        return createExcelSheet(aoa);
    }

    function buildVatSummarySheet() {
        const filteredSales = getFilteredData(state.salesData);
        const filteredPurchases = getFilteredData(state.purchaseData);
        const filteredCardSales = getFilteredData(state.cardSalesData);
        const activeVatCard = getFilteredVatCardList();

        const salesTax = filteredSales.reduce((s, d) => s + (d.taxAmount || 0), 0);
        const cardTotal = filteredCardSales.reduce((s, d) => s + (d.totalAmount || 0), 0);
        const cardTax = Math.round(cardTotal / 11);
        const outputVat = salesTax + cardTax;

        const purchaseTax = filteredPurchases.reduce((s, d) => s + (d.taxAmount || 0), 0);
        const cardPurchaseTax = activeVatCard.reduce((s, r) => s + (r.totTax || 0), 0);
        const inputVat = purchaseTax + cardPurchaseTax;
        const netVat = outputVat - inputVat;

        const aoa = [
            ['구분', '금액', '비고'],
            ['매출세액 - 세금계산서', salesTax, ''],
            ['매출세액 - 카드매출', cardTax, ''],
            ['매출세액 합계', outputVat, '세금계산서 + 카드매출'],
            ['매입세액 - 세금계산서', purchaseTax, ''],
            ['매입세액 - 사업용신용카드', cardPurchaseTax, ''],
            ['매입세액 합계', inputVat, '세금계산서 + 신용카드'],
            ['예상 납부(환급)세액', netVat, netVat <= 0 ? '환급 예정 (매입세액 초과)' : '납부 필요 (매출세액 초과)']
        ];
        return createExcelSheet(aoa);
    }

    function buildFixedLaborSheet(ignorePersonFilter = false) {
        const filteredLabor = getFilteredFixedData(state.fixedLaborData, true);
        const selectedPerson = ignorePersonFilter ? 'ALL' : (state.selectedLaborPerson || 'ALL');
        const aoa = [['년/월', '구분(성명)', '직급', '급여', '4대보험', '법인카드', '개인 합계', '월 합계']];
        let totSal = 0, totIns = 0, totCard = 0, grandTot = 0;

        filteredLabor.forEach(monthData => {
            const items = selectedPerson === 'ALL'
                ? (monthData.items || [])
                : (monthData.items || []).filter(i => i.name === selectedPerson);
            const monthTotal = items.reduce((s, i) => s + (i.salary || 0) + (i.ins || 0) + (i.card || 0), 0);
            items.forEach((item, idx) => {
                const itemTotal = (item.salary || 0) + (item.ins || 0) + (item.card || 0);
                totSal += (item.salary || 0);
                totIns += (item.ins || 0);
                totCard += (item.card || 0);
                grandTot += itemTotal;
                aoa.push([monthData.month || '', item.name || '', item.role || '', item.salary || 0, item.ins || 0, item.card || 0, itemTotal, idx === 0 ? monthTotal : '']);
            });
        });
        aoa.push([selectedPerson === 'ALL' ? '전체 직원 총합계' : `[${selectedPerson}] 총합계`, '', '', totSal, totIns, totCard, grandTot, grandTot]);
        return createExcelSheet(aoa);
    }

    function buildFixedOfficeSheet() {
        const cols = state.fixedOfficeColumns || [];
        const filtered = getFilteredFixedData(state.fixedOfficeData, false);
        const header = ['년월', ...cols.map(c => c.label), '월 합계'];
        const aoa = [header];
        const colTotals = {};
        cols.forEach(c => { colTotals[c.id] = 0; });
        let grandTotal = 0;

        filtered.forEach(row => {
            let rowTotal = 0;
            const line = [row.month || ''];
            cols.forEach(c => {
                const val = row[c.id] || 0;
                rowTotal += val;
                colTotals[c.id] += val;
                line.push(val);
            });
            grandTotal += rowTotal;
            line.push(rowTotal);
            aoa.push(line);
        });
        aoa.push(['총합계', ...cols.map(c => colTotals[c.id]), grandTotal]);
        return createExcelSheet(aoa);
    }

    function buildFixedVendorSheet() {
        const cols = state.fixedVendorColumns || [];
        const filtered = getFilteredFixedData(state.fixedVendorData, false);
        const header = ['년월', ...cols.map(c => c.label), '월 합계'];
        const aoa = [header];
        const colTotals = {};
        cols.forEach(c => { colTotals[c.id] = 0; });
        let grandTotal = 0;

        filtered.forEach(row => {
            let rowTotal = 0;
            const line = [row.month || ''];
            cols.forEach(c => {
                const val = row[c.id] || 0;
                rowTotal += val;
                colTotals[c.id] += val;
                line.push(val);
            });
            grandTotal += rowTotal;
            line.push(rowTotal);
            aoa.push(line);
        });
        aoa.push(['총합계', ...cols.map(c => colTotals[c.id]), grandTotal]);
        return createExcelSheet(aoa);
    }

    function buildExtInvStockSheet(groupKey = 'all') {
        const { categories, groupTotals } = computeExtInventoryModel();
        if (groupKey === 'all') {
            const displayList = categories.filter(c => c.totalBuyQty > 0 || c.totalSoldQty > 0);
            const aoa = [['품목코드', '2026년 매입수량', '2026년 재고수량', '2027년 매입수량', '2027년 재고수량', '별도수량', '별도 재고수량', '판매수량', '소진율', '판매금액', '재고수량', '재고평가금액', '상태']];
            displayList.forEach(c => {
                const soldRate = c.totalBuyQty > 0 ? (c.totalSoldQty / c.totalBuyQty) : 0;
                const status = c.totalStockQty <= 0 ? '품절' : (c.totalStockQty <= 5 ? '재고 부족' : '보유중');
                aoa.push([
                    c.code,
                    c.groups.pre2026.buyQty, c.groups.pre2026.stockQty,
                    c.groups.pre2027.buyQty, c.groups.pre2027.stockQty,
                    c.groups.separate.buyQty, c.groups.separate.stockQty,
                    c.totalSoldQty, soldRate, c.totalSoldAmount, c.totalStockQty, c.totalStockValue, status
                ]);
            });
            const g26 = groupTotals.pre2026, g27 = groupTotals.pre2027, gSep = groupTotals.separate, gAll = groupTotals.all;
            aoa.push([
                '합계',
                g26.buyQty, g26.stockQty,
                g27.buyQty, g27.stockQty,
                gSep.buyQty, gSep.stockQty,
                gAll.soldQty, gAll.buyQty > 0 ? (gAll.soldQty / gAll.buyQty) : 0, gAll.soldAmount, gAll.stockQty, gAll.stockValue, ''
            ]);
            return createExcelSheet(aoa, [8]);
        }

        const displayList = categories.filter(c => {
            const b = c.groups[groupKey];
            return b && (b.buyQty > 0 || b.soldQty > 0);
        });
        const g = groupTotals[groupKey];
        const qtyLabel = groupKey === 'pre2026' ? '2026년 매입수량' : (groupKey === 'pre2027' ? '2027년 매입수량' : '별도수량');
        const aoa = [['품목코드', '매입단가(공급가)', qtyLabel, '매입금액(VAT)', '판매수량', '소진율', '판매금액', '재고수량', '재고평가금액', '상태']];
        displayList.forEach(c => {
            const b = c.groups[groupKey];
            const soldRate = b.buyQty > 0 ? (b.soldQty / b.buyQty) : 0;
            const status = b.stockQty <= 0 ? '품절' : (b.stockQty <= 5 ? '재고 부족' : '보유중');
            aoa.push([c.code, b.unitPrice, b.buyQty, b.buyAmount, b.soldQty, soldRate, b.soldAmount, b.stockQty, b.stockValue, status]);
        });
        aoa.push([`${g.label} 합계`, '', g.buyQty, g.buyAmount, g.soldQty, g.buyQty > 0 ? (g.soldQty / g.buyQty) : 0, g.soldAmount, g.stockQty, g.stockValue, '']);
        return createExcelSheet(aoa, [5]);
    }

    function buildExtInvAddPurchaseSheet(ignoreFilter = false) {
        const allData = state.extInvAddPurchaseData || [];
        const filterKey = ignoreFilter ? 'all' : (state.extInvPurchaseFilter || 'all');
        const data = filterKey === 'all'
            ? allData
            : allData.filter(r => classifyExtPurchaseGroup(r) === filterKey);
        const aoa = [['일자-No.', '구분', '사양', '품목코드', '품목명(규격)', '수량', '단가', '공급가액', '부가세', '합계']];
        let totQty = 0, totSup = 0, totTax = 0, totAmt = 0;
        data.forEach(r => {
            totQty += (r.qty || 0);
            totSup += (r.supplyAmount || 0);
            totTax += (r.taxAmount || 0);
            totAmt += (r.totalAmount || 0);
            aoa.push([r.dateNo || '', r.category || '', r.spec || '', r.code || '', r.name || '', r.qty || 0, r.unitPrice || 0, r.supplyAmount || 0, r.taxAmount || 0, r.totalAmount || 0]);
        });
        aoa.push([`합계 (${data.length}건)`, '', '', '', '', totQty, '', totSup, totTax, totAmt]);
        return createExcelSheet(aoa);
    }

    function buildExtInvSalesSheet(ignoreSearch = false) {
        const data = getFilteredExtInvSalesData();
        const searchTerm = ignoreSearch ? '' : ((document.getElementById('ext-inv-sales-search') || {}).value || '').trim().toLowerCase();
        const filtered = searchTerm
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(searchTerm)) ||
                (r.name && r.name.toLowerCase().includes(searchTerm)) ||
                (r.code && r.code.toLowerCase().includes(searchTerm)))
            : data;

        const aoa = [['일자', '거래처명', '품목코드', '품목명', '수량', '판매단가', '합계금액', '공급가액', '세액']];
        let totQty = 0, totAmt = 0, totSup = 0, totTax = 0;
        filtered.forEach(r => {
            totQty += (r.qty || 0); totAmt += (r.totalAmount || 0); totSup += (r.supplyAmount || 0); totTax += (r.taxAmount || 0);
            aoa.push([(r.dateNo || '').split(' ')[0], r.buyer || '', r.code || '', r.name || '', r.qty || 0, r.unitPrice || 0, r.totalAmount || 0, r.supplyAmount || 0, r.taxAmount || 0]);
        });
        aoa.push([`합계 (${filtered.length}건)`, '', '', '', totQty, '', totAmt, totSup, totTax]);
        return createExcelSheet(aoa);
    }

    function buildNgsAvgCostMap(skuSummary) {
        const map = new Map();
        skuSummary.forEach(item => {
            map.set(item.code, { supply: item.avgBuySupply, total: item.avgBuyTotal });
        });
        return map;
    }

    function buildNgsReportSheet() {
        const skuSummary = getNgsInventorySummaryByCode();
        const avgCostMap = buildNgsAvgCostMap(skuSummary);
        const rows = buildNgsPeriodRows(avgCostMap);
        const isTotal = state.ngsReportBasis === 'total';
        const basisLabel = isTotal ? '합계(VAT포함)' : '공급가액';

        const aoa = [[`기간 (${basisLabel})`, '매입 건수', '매입 수량', '매입액 (A)', '판매 건수', '판매 수량', '판매 매출액 (B)', '추정 판매원가 (C)', '매출총이익 (B-C)', '마진율', '기간 수지 (B-A)']];
        [...rows].reverse().forEach(r => {
            aoa.push([r.label, r.buyCount, r.buyQty, r.buyAmt, r.soldCount, r.soldQty, r.soldAmt, r.estCogs, r.grossProfit, r.soldAmt > 0 ? (r.marginRate / 100) : 0, r.cashDiff]);
        });

        const tBuyCnt = rows.reduce((s, r) => s + r.buyCount, 0);
        const tBuyQty = rows.reduce((s, r) => s + r.buyQty, 0);
        const tBuyAmt = rows.reduce((s, r) => s + r.buyAmt, 0);
        const tSoldCnt = rows.reduce((s, r) => s + r.soldCount, 0);
        const tSoldQty = rows.reduce((s, r) => s + r.soldQty, 0);
        const tSoldAmt = rows.reduce((s, r) => s + r.soldAmt, 0);
        const tEstCogs = rows.reduce((s, r) => s + r.estCogs, 0);
        const tGp = tSoldAmt - tEstCogs;
        const tMargin = tSoldAmt > 0 ? (tGp / tSoldAmt) : 0;
        const tCash = tSoldAmt - tBuyAmt;
        aoa.push([`합계 (${rows.length}개 기간)`, tBuyCnt, tBuyQty, tBuyAmt, tSoldCnt, tSoldQty, tSoldAmt, tEstCogs, tGp, tMargin, tCash]);
        return createExcelSheet(aoa, [9]);
    }

    function buildNgsStockSheet(ignoreFilter = false) {
        const skuSummary = getNgsInventorySummaryByCode();
        const isTotal = state.ngsReportBasis === 'total';
        const statusFilter = ignoreFilter ? 'all' : (state.ngsStockStatusFilter || 'all');
        const q = ignoreFilter ? '' : ((document.getElementById('ngs-inv-stock-search') || {}).value || '').trim().toLowerCase();

        const filtered = skuSummary.filter(item => {
            if (statusFilter === 'in-stock' && item.stockQty <= 5) return false;
            if (statusFilter === 'low' && !(item.stockQty > 0 && item.stockQty <= 5)) return false;
            if (statusFilter === 'out' && item.stockQty > 0) return false;
            if (q) {
                return (item.code && item.code.toLowerCase().includes(q)) ||
                       (item.name && item.name.toLowerCase().includes(q));
            }
            return true;
        });

        const aoa = [['품목코드', '품목명(규격)', '매입수량', '평균매입단가', '매입금액', '판매수량', '판매율', '평균판매단가', '판매금액', '잔여수량', '재고평가액', '상태']];
        let sBuyQty = 0, sBuyAmt = 0, sSoldQty = 0, sSoldAmt = 0, sStockQty = 0, sStockVal = 0;

        filtered.forEach(c => {
            const buyAmt = isTotal ? c.buyTotal : c.buySupply;
            const avgBuy = Math.round(isTotal ? c.avgBuyTotal : c.avgBuySupply);
            const soldAmt = isTotal ? c.soldTotal : c.soldSupply;
            const avgSold = Math.round(isTotal ? c.avgSoldTotal : c.avgSoldSupply);
            const stockVal = isTotal ? c.stockValueTotal : c.stockValueSupply;
            const status = c.stockQty < 0 ? '매입확인필요' : (c.stockQty === 0 ? '품절' : (c.stockQty <= 5 ? '재고 부족' : '보유중'));
            const soldRate = c.buyQty > 0 ? (c.soldRate / 100) : 0;

            sBuyQty += c.buyQty; sBuyAmt += buyAmt; sSoldQty += c.soldQty;
            sSoldAmt += soldAmt; sStockQty += c.stockQty; sStockVal += stockVal;
            aoa.push([c.code, c.name, c.buyQty, avgBuy, buyAmt, c.soldQty, soldRate, avgSold, soldAmt, c.stockQty, stockVal, status]);
        });
        aoa.push([`합계 (${filtered.length}종)`, '', sBuyQty, '', sBuyAmt, sSoldQty, sBuyQty > 0 ? (sSoldQty / sBuyQty) : 0, '', sSoldAmt, sStockQty, sStockVal, '']);
        return createExcelSheet(aoa, [6]);
    }

    function buildNgsSalesSheet(ignoreSearch = false) {
        const data = getNgsFilteredRecords(state.ngsInvSalesData, true);
        const q = ignoreSearch ? '' : ((document.getElementById('ngs-inv-sales-search') || {}).value || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const aoa = [['일자-No.', '거래처명', '품목코드', '품목명(규격)', '수량', '단가', '공급가액', '부가세', '합계']];
        let tQty = 0, tSup = 0, tTax = 0, tAmt = 0;
        filtered.forEach(r => {
            tQty += (r.qty || 0); tSup += (r.supplyAmount || 0); tTax += (r.taxAmount || 0); tAmt += (r.totalAmount || 0);
            aoa.push([r.dateNo || '', r.buyer || '', r.code || '', r.name || '', r.qty || 0, r.unitPrice || 0, r.supplyAmount || 0, r.taxAmount || 0, r.totalAmount || 0]);
        });
        aoa.push([`합계 (${filtered.length}건)`, '', '', '', tQty, '', tSup, tTax, tAmt]);
        return createExcelSheet(aoa);
    }

    function buildNgsPurchaseSheet(ignoreSearch = false) {
        const data = getNgsFilteredRecords(state.ngsInvPurchaseData, true);
        const q = ignoreSearch ? '' : ((document.getElementById('ngs-inv-purchase-search') || {}).value || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.supplier && r.supplier.toLowerCase().includes(q)) ||
                (r.client && r.client.toLowerCase().includes(q)) ||
                (r.spec && r.spec.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const aoa = [['일자-No.', '구매처명', '납품처', '사양', '품목코드', '품목명(규격)', '수량', '단가', '공급가액', '부가세', '합계']];
        let tQty = 0, tSup = 0, tTax = 0, tAmt = 0;
        filtered.forEach(r => {
            tQty += (r.qty || 0); tSup += (r.supplyAmount || 0); tTax += (r.taxAmount || 0); tAmt += (r.totalAmount || 0);
            aoa.push([r.dateNo || '', r.supplier || '', r.client || '', r.spec || '', r.code || '', r.name || '', r.qty || 0, r.unitPrice || 0, r.supplyAmount || 0, r.taxAmount || 0, r.totalAmount || 0]);
        });
        aoa.push([`합계 (${filtered.length}건)`, '', '', '', '', '', tQty, '', tSup, tTax, tAmt]);
        return createExcelSheet(aoa);
    }

    function buildTwistReportSheet() {
        const rows = buildTwistPeriodRows();
        const isTotal = state.twistReportBasis === 'total';
        const basisLabel = isTotal ? 'VAT포함 기준' : '공급가 기준';

        const aoa = [['기간', '매입 건수', '매입 공급가액', '매입 부가세', '매입 합계(VAT)', '판매 건수', '판매 공급가액', '판매 부가세', '판매 합계(VAT)', `매출이익 (${basisLabel})`, '마진율', '수지 상태']];
        [...rows].reverse().forEach(r => {
            const status = r.profit > 0 ? '흑자' : (r.profit < 0 ? '적자(선매입)' : '보합');
            aoa.push([r.label, r.buyCount, r.buySupply, r.buyTax, r.buyTotal, r.soldCount, r.soldSupply, r.soldTax, r.soldTotal, r.profit, r.soldAmt > 0 ? (r.marginRate / 100) : 0, status]);
        });

        const tBuyCnt = rows.reduce((s, r) => s + r.buyCount, 0);
        const tBuySup = rows.reduce((s, r) => s + r.buySupply, 0);
        const tBuyTax = rows.reduce((s, r) => s + r.buyTax, 0);
        const tBuyTot = rows.reduce((s, r) => s + r.buyTotal, 0);
        const tBuyAmt = rows.reduce((s, r) => s + r.buyAmt, 0);
        const tSoldCnt = rows.reduce((s, r) => s + r.soldCount, 0);
        const tSoldSup = rows.reduce((s, r) => s + r.soldSupply, 0);
        const tSoldTax = rows.reduce((s, r) => s + r.soldTax, 0);
        const tSoldTot = rows.reduce((s, r) => s + r.soldTotal, 0);
        const tSoldAmt = rows.reduce((s, r) => s + r.soldAmt, 0);
        const tProfit = tSoldAmt - tBuyAmt;
        const tMargin = tSoldAmt > 0 ? (tProfit / tSoldAmt) : 0;
        aoa.push([`합계 (${rows.length}개 기간)`, tBuyCnt, tBuySup, tBuyTax, tBuyTot, tSoldCnt, tSoldSup, tSoldTax, tSoldTot, tProfit, tMargin, tProfit >= 0 ? '흑자' : '적자']);
        return createExcelSheet(aoa, [10]);
    }

    function buildTwistBuyersSheet(ignoreSearch = false) {
        const allBuyers = buildTwistBuyerSummary();
        const q = ignoreSearch ? '' : ((document.getElementById('twist-buyer-search') || {}).value || '').trim().toLowerCase();
        const filtered = q ? allBuyers.filter(b => b.buyer.toLowerCase().includes(q)) : allBuyers;

        const aoa = [['순위', '거래처명', '판매 건수', '공급가액', '부가세', '합계금액', '매출 비중']];
        let tCnt = 0, tSup = 0, tTax = 0, tAmt = 0, tShare = 0;
        filtered.forEach((b, i) => {
            tCnt += b.count; tSup += b.supply; tTax += b.tax; tAmt += b.total; tShare += b.share;
            aoa.push([i + 1, b.buyer, b.count, b.supply, b.tax, b.total, b.share / 100]);
        });
        aoa.push(['합계', `${filtered.length}개 거래처`, tCnt, tSup, tTax, tAmt, tShare / 100]);
        return createExcelSheet(aoa, [6]);
    }

    function buildTwistSalesSheet(ignoreSearch = false) {
        const data = getTwistFilteredRecords(state.twistSalesData, true);
        const q = ignoreSearch ? '' : ((document.getElementById('twist-sales-search') || {}).value || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.buyer && r.buyer.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.spec && r.spec.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const aoa = [['일자-No.', '거래처명', '품목코드', '품목명(규격)', '사양', '수량', '단가', '공급가액', '부가세', '합계']];
        let tQty = 0, tSup = 0, tTax = 0, tAmt = 0;
        filtered.forEach(r => {
            tQty += (r.qty || 0); tSup += (r.supplyAmount || 0); tTax += (r.taxAmount || 0); tAmt += (r.totalAmount || 0);
            aoa.push([r.dateNo || '', r.buyer || '', r.code || '', r.name || '', r.spec || '', r.qty || 0, r.unitPrice || 0, r.supplyAmount || 0, r.taxAmount || 0, r.totalAmount || 0]);
        });
        aoa.push([`합계 (${filtered.length}건)`, '', '', '', '', tQty, '', tSup, tTax, tAmt]);
        return createExcelSheet(aoa);
    }

    function buildTwistPurchaseSheet(ignoreSearch = false) {
        const data = getTwistFilteredRecords(state.twistPurchaseData, true);
        const q = ignoreSearch ? '' : ((document.getElementById('twist-purchase-search') || {}).value || '').trim().toLowerCase();
        const filtered = (q
            ? data.filter(r =>
                (r.supplier && r.supplier.toLowerCase().includes(q)) ||
                (r.client && r.client.toLowerCase().includes(q)) ||
                (r.spec && r.spec.toLowerCase().includes(q)) ||
                (r.code && r.code.toLowerCase().includes(q)) ||
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.dateNo && r.dateNo.toLowerCase().includes(q)))
            : [...data]
        ).sort(compareNgsDateDesc);

        const aoa = [['일자-No.', '구매처명', '납품처', '사양', '품목코드', '품목명(규격)', '수량', '단가', '공급가액', '부가세', '합계']];
        let tQty = 0, tSup = 0, tTax = 0, tAmt = 0;
        filtered.forEach(r => {
            tQty += (r.qty || 0); tSup += (r.supplyAmount || 0); tTax += (r.taxAmount || 0); tAmt += (r.totalAmount || 0);
            aoa.push([r.dateNo || '', r.supplier || '', r.client || '', r.spec || '', r.code || '', r.name || '', r.qty || 0, r.unitPrice || 0, r.supplyAmount || 0, r.taxAmount || 0, r.totalAmount || 0]);
        });
        aoa.push([`합계 (${filtered.length}건)`, '', '', '', '', '', tQty, '', tSup, tTax, tAmt]);
        return createExcelSheet(aoa);
    }

    window.exportExcel = function(type) {
        if (typeof XLSX === 'undefined') {
            alert('엑셀 라이브러리(SheetJS)가 아직 로드되지 않았습니다. 네트워크 연결을 확인 후 새로고침해 주세요.');
            return;
        }

        try {
            const wb = XLSX.utils.book_new();
            const stamp = getExportDateStamp();
            let filename = `NGS결산_${stamp}.xlsx`;
            let toastMsg = '📥 엑셀 파일이 다운로드되었습니다.';

            switch (type) {
                case 'dashboard-summary':
                    XLSX.utils.book_append_sheet(wb, buildDashboardSummarySheet(), '종합현황_손익요약');
                    filename = `NGS결산_종합현황_${stamp}.xlsx`;
                    toastMsg = '📥 종합 현황 손익 요약표가 엑셀로 다운로드되었습니다.';
                    break;

                case 'operating-profit':
                    XLSX.utils.book_append_sheet(wb, buildOperatingProfitSheet(), '월별_영업순이익');
                    filename = `NGS결산_영업순이익_${stamp}.xlsx`;
                    toastMsg = '📥 월별 영업순이익 정산표가 엑셀로 다운로드되었습니다.';
                    break;

                case 'sales':
                    XLSX.utils.book_append_sheet(wb, buildSalesSheet(false), '매출_세부내역');
                    filename = `NGS결산_매출내역_${stamp}.xlsx`;
                    toastMsg = '📥 매출 세부내역이 엑셀로 다운로드되었습니다.';
                    break;

                case 'card-sales':
                    XLSX.utils.book_append_sheet(wb, buildCardSalesSheet(), '카드매출_세부내역');
                    filename = `NGS결산_카드매출_${stamp}.xlsx`;
                    toastMsg = '📥 카드매출 세부내역이 엑셀로 다운로드되었습니다.';
                    break;

                case 'purchases':
                    XLSX.utils.book_append_sheet(wb, buildPurchasesSheet(false), '매입_세부내역');
                    filename = `NGS결산_매입내역_${stamp}.xlsx`;
                    toastMsg = '📥 매입 세부내역이 엑셀로 다운로드되었습니다.';
                    break;

                case 'vat':
                    XLSX.utils.book_append_sheet(wb, buildVatCardSheet(), '신용카드_매입누계');
                    XLSX.utils.book_append_sheet(wb, buildVatSummarySheet(), '부가세_요약');
                    filename = `NGS결산_부가세신고_${stamp}.xlsx`;
                    toastMsg = '📥 부가세 신고 자료(신용카드 매입누계 + 요약)가 엑셀로 다운로드되었습니다.';
                    break;

                case 'fixed-expenses': {
                    const isOffice = document.getElementById('btn-fixed-office')?.classList.contains('active');
                    const isVendor = document.getElementById('btn-fixed-vendor')?.classList.contains('active');
                    const sheets = [
                        { key: 'labor', name: '인건비', build: () => buildFixedLaborSheet(false) },
                        { key: 'office', name: '사무실비용', build: () => buildFixedOfficeSheet() },
                        { key: 'vendor', name: '고정거래처지출', build: () => buildFixedVendorSheet() }
                    ];
                    const activeKey = isOffice ? 'office' : (isVendor ? 'vendor' : 'labor');
                    sheets.sort((a, b) => (a.key === activeKey ? -1 : (b.key === activeKey ? 1 : 0)));
                    sheets.forEach(s => XLSX.utils.book_append_sheet(wb, s.build(), s.name));
                    filename = `NGS결산_고정지출_${stamp}.xlsx`;
                    toastMsg = '📥 고정지출 자료(인건비 · 사무실비용 · 고정거래처)가 엑셀로 다운로드되었습니다.';
                    break;
                }

                case 'ext-inv-stock':
                    XLSX.utils.book_append_sheet(wb, buildExtInvStockSheet('all'), 'EXT_통합재고현황');
                    XLSX.utils.book_append_sheet(wb, buildExtInvStockSheet('pre2026'), 'EXT_2026선매입');
                    XLSX.utils.book_append_sheet(wb, buildExtInvStockSheet('separate'), 'EXT_별도구매');
                    XLSX.utils.book_append_sheet(wb, buildExtInvStockSheet('pre2027'), 'EXT_2027할인선매입');
                    filename = `NGS결산_EXT재고현황_${stamp}.xlsx`;
                    toastMsg = '📥 EXT 품목별 재고 현황(통합 · 2026선매입 · 별도구매 · 2027할인선매입 4개 시트)이 엑셀로 다운로드되었습니다.';
                    break;

                case 'ext-inv-add-purchase':
                    XLSX.utils.book_append_sheet(wb, buildExtInvAddPurchaseSheet(), 'EXT_추가매입현황');
                    filename = `NGS결산_EXT추가매입현황_${stamp}.xlsx`;
                    toastMsg = '📥 EXT 추가 매입 현황이 엑셀로 다운로드되었습니다.';
                    break;

                case 'ext-inv-sales':
                    XLSX.utils.book_append_sheet(wb, buildExtInvSalesSheet(false), 'EXT_판매현황');
                    filename = `NGS결산_EXT판매현황_${stamp}.xlsx`;
                    toastMsg = '📥 EXT 판매현황 리스트가 엑셀로 다운로드되었습니다.';
                    break;

                case 'ngs-inv-report':
                    XLSX.utils.book_append_sheet(wb, buildNgsReportSheet(), 'NGS_결산보고서');
                    filename = `NGS결산_NGS결산보고서_${stamp}.xlsx`;
                    toastMsg = '📥 NGS 년·분기·월 결산 보고서가 엑셀로 다운로드되었습니다.';
                    break;

                case 'ngs-inv-stock':
                    XLSX.utils.book_append_sheet(wb, buildNgsStockSheet(false), 'NGS_품목별재고현황');
                    filename = `NGS결산_NGS재고현황_${stamp}.xlsx`;
                    toastMsg = '📥 NGS 품목별 재고 현황이 엑셀로 다운로드되었습니다.';
                    break;

                case 'ngs-inv-sales':
                    XLSX.utils.book_append_sheet(wb, buildNgsSalesSheet(false), 'NGS_판매내역');
                    filename = `NGS결산_NGS판매내역_${stamp}.xlsx`;
                    toastMsg = '📥 NGS 판매 내역이 엑셀로 다운로드되었습니다.';
                    break;

                case 'ngs-inv-purchase':
                    XLSX.utils.book_append_sheet(wb, buildNgsPurchaseSheet(false), 'NGS_매입내역');
                    filename = `NGS결산_NGS매입내역_${stamp}.xlsx`;
                    toastMsg = '📥 NGS 매입 내역이 엑셀로 다운로드되었습니다.';
                    break;

                case 'twist-report':
                    XLSX.utils.book_append_sheet(wb, buildTwistReportSheet(), 'TWIST_결산보고서');
                    filename = `NGS결산_TWIST결산보고서_${stamp}.xlsx`;
                    toastMsg = '📥 TWIST 연도별·분기별·월별 결산 보고서가 엑셀로 다운로드되었습니다.';
                    break;

                case 'twist-buyers':
                    XLSX.utils.book_append_sheet(wb, buildTwistBuyersSheet(false), 'TWIST_거래처별판매');
                    filename = `NGS결산_TWIST거래처별판매_${stamp}.xlsx`;
                    toastMsg = '📥 TWIST 거래처별 판매 현황이 엑셀로 다운로드되었습니다.';
                    break;

                case 'twist-sales':
                    XLSX.utils.book_append_sheet(wb, buildTwistSalesSheet(false), 'TWIST_판매내역');
                    filename = `NGS결산_TWIST판매내역_${stamp}.xlsx`;
                    toastMsg = '📥 TWIST 판매 내역이 엑셀로 다운로드되었습니다.';
                    break;

                case 'twist-purchase':
                    XLSX.utils.book_append_sheet(wb, buildTwistPurchaseSheet(false), 'TWIST_매입내역');
                    filename = `NGS결산_TWIST매입내역_${stamp}.xlsx`;
                    toastMsg = '📥 TWIST 매입 내역이 엑셀로 다운로드되었습니다.';
                    break;

                case 'all':
                default:
                    XLSX.utils.book_append_sheet(wb, buildDashboardSummarySheet(), '종합현황');
                    if (state.isVatAuthorized) {
                        XLSX.utils.book_append_sheet(wb, buildOperatingProfitSheet(), '영업순이익');
                    }
                    XLSX.utils.book_append_sheet(wb, buildSalesSheet(true), '매출내역');
                    XLSX.utils.book_append_sheet(wb, buildCardSalesSheet(), '카드매출');
                    XLSX.utils.book_append_sheet(wb, buildPurchasesSheet(true), '매입내역');
                    XLSX.utils.book_append_sheet(wb, buildExtInvStockSheet(), 'EXT_재고현황');
                    XLSX.utils.book_append_sheet(wb, buildExtInvAddPurchaseSheet(true), 'EXT_매입현황');
                    XLSX.utils.book_append_sheet(wb, buildExtInvSalesSheet(true), 'EXT_판매현황');
                    XLSX.utils.book_append_sheet(wb, buildNgsReportSheet(), 'NGS_결산보고서');
                    XLSX.utils.book_append_sheet(wb, buildNgsStockSheet(true), 'NGS_재고현황');
                    XLSX.utils.book_append_sheet(wb, buildNgsSalesSheet(true), 'NGS_판매내역');
                    XLSX.utils.book_append_sheet(wb, buildNgsPurchaseSheet(true), 'NGS_매입내역');
                    XLSX.utils.book_append_sheet(wb, buildTwistReportSheet(), 'TWIST_결산보고서');
                    XLSX.utils.book_append_sheet(wb, buildTwistBuyersSheet(true), 'TWIST_거래처별판매');
                    XLSX.utils.book_append_sheet(wb, buildTwistSalesSheet(true), 'TWIST_판매내역');
                    XLSX.utils.book_append_sheet(wb, buildTwistPurchaseSheet(true), 'TWIST_매입내역');
                    if (state.isVatAuthorized) {
                        XLSX.utils.book_append_sheet(wb, buildVatSummarySheet(), '부가세_요약');
                        XLSX.utils.book_append_sheet(wb, buildVatCardSheet(), '부가세_신용카드매입');
                        XLSX.utils.book_append_sheet(wb, buildFixedLaborSheet(true), '고정지출_인건비');
                        XLSX.utils.book_append_sheet(wb, buildFixedOfficeSheet(), '고정지출_사무실비용');
                        XLSX.utils.book_append_sheet(wb, buildFixedVendorSheet(), '고정지출_고정거래처');
                    }
                    filename = `NGS결산_전체자료_${stamp}.xlsx`;
                    toastMsg = state.isVatAuthorized
                        ? '📥 전체 결산 자료(관리자 탭 포함 21개 시트)가 엑셀로 다운로드되었습니다!'
                        : '📥 전체 결산 자료(15개 시트)가 엑셀로 다운로드되었습니다! (영업순이익·사무운영비는 관리자 인증 후 함께 포함됩니다)';
                    break;
            }

            XLSX.writeFile(wb, filename);
            showToast(toastMsg);
        } catch (err) {
            console.error('엑셀 다운로드 오류:', err);
            alert('엑셀 다운로드 중 오류가 발생했습니다: ' + err.message);
        }
    };

    // ===== 초기화 =====
    async function init() {
        // 로딩 화면
        const loadingOverlay = document.createElement('div');
        loadingOverlay.className = 'loading-overlay';
        loadingOverlay.innerHTML = '<div class="loading-spinner"></div><div class="loading-text">데이터 로딩 중...</div>';
        document.body.appendChild(loadingOverlay);

        await loadData();
        applySharedDataFromUrl();
        bindEvents();
        setupShareButton();

        // 기본 기간: 현재 연도(예: 2026년, 내년 1월 1일부터는 자동으로 2027년)
        const currentYear = String(new Date().getFullYear());
        state.currentPeriod = 'yearly';
        state.selectedSubPeriod = currentYear;
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.period === 'yearly');
        });
        const initSubSelector = document.getElementById('sub-period-selector');
        const initSubSelect = document.getElementById('sub-period-select');
        if (initSubSelector && initSubSelect) {
            const initPeriods = getAvailablePeriods('yearly');
            initSubSelector.style.display = 'block';
            initSubSelect.innerHTML = initPeriods.map(p => `<option value="${p}">${getSubPeriodLabel('yearly', p)}</option>`).join('');
            initSubSelect.value = initPeriods.includes(currentYear) ? currentYear : (initPeriods[0] || currentYear);
            state.selectedSubPeriod = initSubSelect.value;
        }

        // Save and restore active view across refreshes/saves
        const savedView = sessionStorage.getItem('current_view') || 'dashboard';
        switchView(savedView);

        // 로딩 완료
        setTimeout(() => {
            loadingOverlay.classList.add('fade-out');
            setTimeout(() => loadingOverlay.remove(), 500);
        }, 300);
    }

    // 시작
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
