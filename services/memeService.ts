export interface RemoteMemeTemplate {
  id: string;
  name: string;
  blank: string;
  lines: number;
}

export const MEME_TEMPLATES = [
  { id: 'drake', name: 'Drake Hotline Bling' },
  { id: 'disastergirl', name: 'Disaster Girl' },
  { id: 'distracted', name: 'Distracted Boyfriend' },
  { id: 'fine', name: 'This is Fine' },
  { id: 'success', name: 'Success Kid' },
  { id: 'toohigh', name: 'The Rent is Too Damn High' },
  { id: 'rollsafe', name: 'Roll Safe' },
  { id: 'sad-biden', name: 'Sad Biden' },
  { id: 'bad', name: 'X is Bad' },
  { id: 'wonka', name: 'Condescending Wonka' }
];

export const fetchRemoteMemeTemplates = async (): Promise<RemoteMemeTemplate[]> => {
  try {
    const response = await fetch('https://api.memegen.link/templates');
    const data = await response.json();
    return data.map((t: any) => ({
      id: t.id,
      name: t.name,
      blank: t.blank,
      lines: t.lines
    }));
  } catch (error) {
    console.error("Failed to fetch meme templates:", error);
    // Fallback to static list if API fails
    return MEME_TEMPLATES.map(t => ({
      id: t.id,
      name: t.name,
      blank: `https://api.memegen.link/images/${t.id}/_.png`,
      lines: 2
    }));
  }
};

export const generateMemeUrl = (templateId: string, topText: string, bottomText: string, imageUrl?: string): string => {
  if (templateId === 'custom' && imageUrl) {
      // Use memegen custom background feature if needed, or just return the image URL overlay logic?
      // Since memegen supports custom backgrounds via specific URL pattern, but here it's easier to just return the custom image URL 
      // if we were overlaying in canvas. 
      // However, MemeEngine.tsx line 41 expects this to handle custom.
      // For now, let's assume we just return the custom URL and let the UI handle overlay, 
      // OR we use memegen custom URL: https://api.memegen.link/images/custom/top/bottom.png?background=URL
      
      const sanitize = (text: string) => {
        return text.trim().replace(/_/g, '__').replace(/-/g, '--').replace(/\s/g, '_').replace(/\?/g, '~q').replace(/%/g, '~p').replace(/#/g, '~h').replace(/\//g, '~s').replace(/"/g, "''") || '_';
      };
      const top = sanitize(topText);
      const bottom = sanitize(bottomText);
      return `https://api.memegen.link/images/custom/${top}/${bottom}.png?background=${encodeURIComponent(imageUrl)}`;
  }

  // Sanitize text for URL (memegen.link specific escaping)
  // _ -> __, - -> --, space -> _, etc.
  const sanitize = (text: string) => {
    return text
      .trim()
      .replace(/_/g, '__')
      .replace(/-/g, '--')
      .replace(/\s/g, '_')
      .replace(/\?/g, '~q')
      .replace(/%/g, '~p')
      .replace(/#/g, '~h')
      .replace(/\//g, '~s')
      .replace(/"/g, "''");
  };

  const top = sanitize(topText) || '_';
  const bottom = sanitize(bottomText) || '_';
  
  // Use the ID directly, trusting the API or fallback
  return `https://api.memegen.link/images/${templateId}/${top}/${bottom}.png`;
};
