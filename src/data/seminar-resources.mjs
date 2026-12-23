import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export function seminarResources(date, config = {}, publicDir = 'public') {
  const video = config.bilibili?.trim();
  const link = config.link?.trim();
  const pdf = `/materials/${date}.pdf`;
  let player;
  let watch;
  if (video) {
    const source = video.startsWith('BV') ? new URL('https://www.bilibili.com/video/' + video) : new URL(video);
    const id = source.pathname.match(/^\/video\/(BV[a-zA-Z0-9]{10})\/?$/)?.[1];
    if (!id || !['www.bilibili.com', 'm.bilibili.com', 'bilibili.com'].includes(source.hostname)) {
      throw new Error(`Invalid Bilibili video for ${date}. Supply a BV ID or full Bilibili video URL.`);
    }
    const page = source.searchParams.get('p');
    const part = page && /^[1-9]\d*$/.test(page) ? page : '1';
    player = `https://player.bilibili.com/player.html?bvid=${id}&p=${part}&autoplay=1&danmaku=0`;
    watch = `https://www.bilibili.com/video/${id}/${part === '1' ? '' : '?p=' + part}`;
  }
  if (link && new URL(link).protocol !== 'https:') throw new Error(`Use an HTTPS resource link for ${date}`);
  return { player, watch, link, pdf: existsSync(resolve(publicDir, pdf.slice(1))) ? pdf : null };
}
