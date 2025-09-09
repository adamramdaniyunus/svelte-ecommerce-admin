import { supabase } from '$lib/supabase';

function generateFileName(originalName: string): string {
    const timestamp = Date.now();
    const randomNum = Math.floor(Math.random() * 1000);
    const extension = originalName.substring(originalName.lastIndexOf('.'));
    return `${timestamp}-${randomNum}${extension}`;
}


export async function uploadFile(file: File): Promise<string | null> {
    const fileName = generateFileName(file.name);
    const { error } = await supabase.storage
        .from('web-eccomerce')
        .upload(fileName, file);

    if (error) {
        console.error('Error uploading file:', error.message);
        return null;
    }

    const { data: storage } = supabase.storage
        .from('web-eccomerce')
        .getPublicUrl(fileName);

    if (!storage) {
        console.error('Error getting public URL');
        return null;
    }

    return storage.publicUrl;
}

export async function deleteFile(fileName: string): Promise<boolean> {
    const { error } = await supabase.storage
        .from('web-eccomerce')
        .remove([fileName]);

    if (error) {
        console.error('Error deleting file:', error.message);
        return false;
    }

    return true;
}