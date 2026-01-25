import { supabase } from './supabase';

export interface ProjectFile {
  file_path: string;
  content: string;
  file_type: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string;
  version: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectWithFiles extends Project {
  files: ProjectFile[];
}

export async function saveCurrentProject(name: string, description: string = ''): Promise<{ success: boolean; project_id?: string; error?: string }> {
  try {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }

    const projectFiles: ProjectFile[] = [
      {
        file_path: 'package.json',
        content: await fetchFileContent('/package.json'),
        file_type: 'json'
      },
      {
        file_path: 'src/App.tsx',
        content: await fetchFileContent('/src/App.tsx'),
        file_type: 'tsx'
      },
      {
        file_path: 'src/main.tsx',
        content: await fetchFileContent('/src/main.tsx'),
        file_type: 'tsx'
      },
      {
        file_path: 'src/index.css',
        content: await fetchFileContent('/src/index.css'),
        file_type: 'css'
      },
      {
        file_path: 'README.md',
        content: `# ${name}\n\n${description}\n\n## Trading Exchange Application\n\nThis is a cryptocurrency trading exchange application built with React, TypeScript, and Supabase.\n\n## Features\n\n- Real-time market data\n- Trading simulation\n- Portfolio management\n- Web3 wallet integration\n- Price alerts\n- Leaderboard\n\n## Installation\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\``,
        file_type: 'md'
      }
    ];

    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/save-project`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        description,
        version: '1.0.0',
        files: projectFiles
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.error || 'Failed to save project' };
    }

    return { success: true, project_id: result.project_id };
  } catch (error) {
    console.error('Error saving project:', error);
    return { success: false, error: 'Failed to save project' };
  }
}

async function fetchFileContent(path: string): Promise<string> {
  try {
    const response = await fetch(path);
    return await response.text();
  } catch (error) {
    console.error(`Error fetching ${path}:`, error);
    return '';
  }
}

export async function getUserProjects(): Promise<Project[]> {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
}

export async function getProjectWithFiles(projectId: string): Promise<ProjectWithFiles | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      throw new Error('Not authenticated');
    }

    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/export-project?projectId=${projectId}`;
    const response = await fetch(apiUrl, {
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch project');
    }

    const result = await response.json();
    return {
      ...result.project,
      files: result.files
    };
  } catch (error) {
    console.error('Error fetching project:', error);
    return null;
  }
}

export async function downloadProjectAsZip(projectId: string, projectName: string): Promise<void> {
  try {
    const project = await getProjectWithFiles(projectId);

    if (!project) {
      throw new Error('Project not found');
    }

    const blob = new Blob(
      [JSON.stringify(project, null, 2)],
      { type: 'application/json' }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading project:', error);
    throw error;
  }
}

export async function deleteProject(projectId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting project:', error);
    return false;
  }
}
