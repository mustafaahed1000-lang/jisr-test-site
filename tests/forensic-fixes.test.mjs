import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  signProxyAsset,
  verifyProxyAssetSignature,
  isBlockedIpAddress,
  assertPublicHttpAssetUrl
} from '../oracle/functions/lib/proxy-sign.mjs';
import { isLegacyAllowedImageHost, isSafeLegacyPdfHost } from '../oracle/functions/lib/asset-proxy.mjs';
import {
  safeHttpUrl,
  isPlaceholderUrl,
  proxiedImageUrl,
  signedProxyImageUrl,
  signedProxyPdfUrls,
  selectScopedMedia
} from '../oracle/functions/lib/rich-html.mjs';
import {
  cleanSocialQuery,
  rewriteSearchQueryForWeb,
  searchSearxngImages,
  searchWebPdfFiles
} from '../oracle/functions/lib/agent-tools.mjs';
import {
  findZamaylCourse,
  removeUngroundedLinks
} from '../oracle/functions/university-assistant.mjs';
import {
  hasPlaceholderUrl,
  hasInlinePlaceholderInReply,
  extractUrlsFromText,
  computeLexicalOverlapScore
} from '../audit-lab/lib/citation-auditor.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('proxy-sign: HMAC signatures validate exact URLs and reject tampered URLs', () => {
  const url = 'https://upload.wikimedia.org/wikipedia/commons/3/34/Elon_Musk_Royal_Society_%28crop2%29.jpg';
  const sig = signProxyAsset(url);
  assert.equal(sig.length, 24);
  assert.equal(verifyProxyAssetSignature(url, sig), true);
  assert.equal(verifyProxyAssetSignature(`${url}?tampered=1`, sig), false);
  assert.equal(verifyProxyAssetSignature(url, '0'.repeat(24)), false);
  assert.equal(verifyProxyAssetSignature(url, ''), false);
});

test('proxy-sign SSRF guard: blocks loopback, private LAN, link-local metadata, IPv6 ULA', async () => {
  for (const ip of ['127.0.0.1', '10.0.0.5', '172.16.10.2', '192.168.1.1', '169.254.169.254', '::1', 'fe80::1', 'fc00::1']) {
    assert.equal(isBlockedIpAddress(ip), true, `Expected ${ip} blocked`);
  }
  assert.equal(isBlockedIpAddress('8.8.8.8'), false);

  await assert.rejects(() => assertPublicHttpAssetUrl('http://127.0.0.1:8091/search', { allowHttp: true }), /Blocked internal IP|SSRF|غير مسموح/);
  await assert.rejects(() => assertPublicHttpAssetUrl('http://169.254.169.254/latest/meta-data/', { allowHttp: true }), /Blocked internal IP|SSRF|غير مسموح/);
  await assert.rejects(() => assertPublicHttpAssetUrl('file:///etc/passwd', { allowHttp: true }), /Unsupported URL scheme/i);
  await assert.rejects(() => assertPublicHttpAssetUrl('https://localhost/admin.pdf', { allowHttp: true }), /Blocked internal|SSRF|غير مسموح/i);
});

test('asset-proxy legacy host allowlists remain strict for unsigned URLs', () => {
  assert.equal(isLegacyAllowedImageHost('https://www.qou.edu/images/a.png'), true);
  assert.equal(isLegacyAllowedImageHost('https://scontent.xx.fbcdn.net/v/a.jpg'), true);
  assert.equal(isLegacyAllowedImageHost('https://example.com/a.jpg'), false);
  assert.equal(isSafeLegacyPdfHost('https://www.qou.edu/files/guide.pdf'), true);
  assert.equal(isSafeLegacyPdfHost('https://file.zamayl.com/course_101.pdf?verify=abc'), true);
  assert.equal(isSafeLegacyPdfHost('https://evil.example.com/a.pdf'), false);
});

test('rich-html: strips placeholder URLs and attaches signed image/pdf proxy URLs while filtering PNG farms', () => {
  assert.equal(isPlaceholderUrl('https://www.zamayl.com/files/?id=رقم_المقرر'), true);
  assert.equal(isPlaceholderUrl('https://www.zamayl.com/courses/?id=[رقم_المقرر]'), true);
  assert.equal(safeHttpUrl('https://www.zamayl.com/files/?id=رقم_المقرر'), '');
  assert.equal(safeHttpUrl('https://file.zamayl.com/course_101_0101.pdf?verify=xyz'), 'https://file.zamayl.com/course_101_0101.pdf?verify=xyz');

  const signedImg = signedProxyImageUrl('https://upload.wikimedia.org/a.jpg');
  assert.match(signedImg, /^\/api\/proxy-image\?url=.*&sig=[a-f0-9]{24}$/);
  const signedPdf = signedProxyPdfUrls('https://file.zamayl.com/course_101.pdf?verify=abc', 'تعلم كيف تتعلم');
  assert.match(signedPdf.previewUrl, /^\/api\/proxy-file\?url=.*&sig=[a-f0-9]{24}$/);
  assert.match(signedPdf.downloadUrl, /&download=1&name=/);
  assert.equal(proxiedImageUrl('https://www.qou.edu/pic.jpg'), '/api/proxy-image?url=https%3A%2F%2Fwww.qou.edu%2Fpic.jpg');
  assert.equal(proxiedImageUrl('https://upload.wikimedia.org/a.jpg'), 'https://upload.wikimedia.org/a.jpg');

  const scoped = selectScopedMedia({
    query: 'اعطيني صورة ايلون ماسك وملف pdf تعلم كيف تتعلم',
    sources: [
      {
        title: 'PNGEgg Elon',
        url: 'https://www.pngegg.com/en/png-abc',
        media: [{ kind: 'صورة', url: 'https://e7.pngegg.com/pngimages/123/elon.png', title: 'elon png' }]
      },
      {
        title: 'Elon Musk portrait',
        url: 'https://commons.wikimedia.org/wiki/File:Elon.jpg',
        media: [{ kind: 'صورة', url: 'https://upload.wikimedia.org/wikipedia/commons/Elon.jpg', title: 'إيلون ماسك' }]
      },
      {
        title: 'مقرر تعلم كيف تتعلم',
        url: 'https://www.zamayl.com/courses/?id=101',
        media: [{ kind: 'كتاب جامعي', url: 'https://file.zamayl.com/course_101_0101.pdf?verify=123', title: 'كتاب تعلم كيف تتعلم', download: true }]
      }
    ]
  });

  assert.equal(scoped.images.length, 1);
  assert.equal(scoped.images[0].url, 'https://upload.wikimedia.org/wikipedia/commons/Elon.jpg');
  assert.match(scoped.images[0].proxyUrl, /^\/api\/proxy-image\?url=.*&sig=/);

  assert.equal(scoped.files.length, 1);
  assert.equal(scoped.files[0].isPdf, true);
  assert.match(scoped.files[0].previewUrl, /^\/api\/proxy-file\?url=.*&sig=/);
  assert.match(scoped.files[0].downloadUrl, /&download=1&name=/);
});

test('agent-tools: rewrites noisy Arabic web queries and cleans conversational social queries', () => {
  const rewrittenLion = rewriteSearchQueryForWeb('ما هي اسم الأسد في اللغة العربية وكم اسماً له');
  assert.match(rewrittenLion, /أسماء الأسد/);
  assert.doesNotMatch(rewrittenLion, /^ما هي /);

  const social = cleanSocialQuery('طيب بدي رابط مسلسل مولانا من تيك توك');
  assert.equal(social, 'مسلسل مولانا');

  const socialFb = cleanSocialQuery('هاتلي فيديو فيسبوك عن جامعة القدس المفتوحة');
  assert.equal(socialFb, 'جامعة القدس المفتوحة');
});

test('university-assistant: removeUngroundedLinks rejects Zamayl placeholder URLs and finds تعلم كيف تتعلم in zamayl_courses.json', () => {
  const raw = 'للتنزيل [صفحة الملفات](https://www.zamayl.com/files/?id=رقم_المقرر) أو [المقرر](https://www.zamayl.com/courses/?id=101)';
  const cleaned = removeUngroundedLinks(raw, [{ url: 'https://www.zamayl.com/courses/?id=101' }]);
  assert.doesNotMatch(cleaned, /رقم_المقرر/);
  assert.match(cleaned, /https:\/\/www\.zamayl\.com\/courses\/\?id=101/);

  const parenRaw = 'شاهد [صفحة المصدر](https://commons.wikimedia.org/wiki/File:Elon_Musk_Colorado_2022_(cropped2).jpg) و [مجهول](https://unknown.example.com/File_(crop2).jpg)';
  const parenClean = removeUngroundedLinks(parenRaw, [{ url: 'https://commons.wikimedia.org/wiki/File:Elon_Musk_Colorado_2022_(cropped2).jpg' }]);
  assert.match(parenClean, /\[صفحة المصدر\]\(https:\/\/commons\.wikimedia\.org\/wiki\/File:Elon_Musk_Colorado_2022_\(cropped2\)\.jpg\)/);
  assert.doesNotMatch(parenClean, /(?:^|\s)\)\.jpg|\)\.jpg\.jpg/);

  const courses = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'zamayl_courses.json'), 'utf8'));
  const found = findZamaylCourse('بدي ملف pdf كتاب لي مادة تعلم كيف تتعلم', courses);
  assert.ok(found);
  assert.equal(found.courseNo, 101);
});

test('audit-lab citation-auditor: parses URLs, catches placeholders, and scores Arabic lexical overlap', () => {
  assert.equal(hasPlaceholderUrl('https://www.zamayl.com/files/?id=رقم_المقرر'), true);
  assert.equal(hasPlaceholderUrl('https://file.zamayl.com/course_101.pdf?verify=ok'), false);
  assert.equal(hasInlinePlaceholderInReply('[رابط الصورة المباشر](https://upload.wikimedia.org/wikipedia/commons/Elon.jpg)'), false);
  assert.equal(hasInlinePlaceholderInReply('راجع [صفحة](https://www.zamayl.com/files/?id=[رقم_المقرر])'), true);
  assert.equal(hasInlinePlaceholderInReply('الرابط https://www.zamayl.com/files/?id=رقم_المقرر'), true);
  const urls = extractUrlsFromText('شاهد https://www.tiktok.com/@mbcdrama/video/7614822854655282443 و [المصدر](https://www.qou.edu/ar/index.jsp).');
  assert.equal(urls.length, 2);
  const score = computeLexicalOverlapScore(
    'أسماء الأسد تشمل أسامة والليث والغضنفر',
    'من أسماء الأسد في اللغة العربية أسامة وليث وغضنفر وسبع وقسورة.'
  );
  assert.ok(score >= 0.75, `Expected high lexical overlap, got ${score}`);
});

test('agent-tools: searchSearxngImages filters PNG farms and verifies image MIME; searchWebPdfFiles queries unrestricted SearXNG engines', async () => {
  const realFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (input) => {
      const url = typeof input === 'string' ? input : (input?.href || input?.url || String(input));
      if (url.includes('127.0.0.1:8091/search') && url.includes('categories=images')) {
        assert.equal(new URL(url).searchParams.get('engines'), null, 'Must not hardcode broken SearXNG engines');
        return new Response(JSON.stringify({
          results: [
            { img_src: 'https://e7.pngegg.com/pngimages/123/elon.png', url: 'https://www.pngegg.com/en/png-123', title: 'PNG Egg' },
            { img_src: 'https://png.pngtree.com/png-vector/elon.png', url: 'https://pngtree.com/freepng/1', title: 'Pngtree' },
            { img_src: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Elon_Musk_Royal_Society.jpg', url: 'https://commons.wikimedia.org/wiki/File:Elon_Musk_Royal_Society.jpg', title: 'Elon Musk portrait', engine: 'google cse images' }
          ]
        }), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (url.includes('upload.wikimedia.org')) {
        return new Response(new Uint8Array([0xff, 0xd8, 0xff]), { status: 200, headers: { 'content-type': 'image/jpeg' } });
      }
      if (url.includes('127.0.0.1:8091/search')) {
        assert.equal(new URL(url).searchParams.get('engines'), null, 'PDF search must not exclude google cse');
        return new Response(JSON.stringify({
          results: [
            { url: 'https://example.edu/book.pdf', title: 'كتاب النحو PDF', content: 'تحميل كتاب النحو pdf', engine: 'google cse' }
          ]
        }), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (url === 'https://example.edu/book.pdf') {
        return new Response('%PDF-1.7 mock', { status: 200, headers: { 'content-type': 'application/pdf' } });
      }
      return new Response('', { status: 404 });
    };

    const imgs = await searchSearxngImages('Elon Musk', { searxngBaseUrl: 'http://127.0.0.1:8091', maxResults: 4 });
    assert.equal(imgs.length, 1);
    assert.equal(imgs[0].imageUrl, 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Elon_Musk_Royal_Society.jpg');

    const pdfs = await searchWebPdfFiles('كتاب النحو', { searxngBaseUrl: 'http://127.0.0.1:8091', maxResults: 4, allowOpenSerp: false });
    assert.equal(pdfs.length, 1);
    assert.equal(pdfs[0].url, 'https://example.edu/book.pdf');
    assert.equal(pdfs[0].media[0].kind, 'ملف PDF');
  } finally {
    globalThis.fetch = realFetch;
  }
});
