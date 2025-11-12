
import React, { useState, useCallback, ChangeEvent } from 'react';
import { ProductData } from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import { SparklesIcon } from './icons/SparklesIcon';
import { Spinner } from './ui/Spinner';

interface ProductFormProps {
  onSubmit: (data: ProductData) => void;
  isLoading: boolean;
  error: string | null;
}

const categories = ["Gia dụng", "Decor", "Thời trang", "Mỹ phẩm", "Công nghệ", "Sách", "Khác"];

const ProductForm: React.FC<ProductFormProps> = ({ onSubmit, isLoading, error }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).slice(0, 3);
      if (selectedFiles.length + files.length > 3) {
        setFormError("Bạn chỉ có thể tải lên tối đa 3 ảnh.");
        return;
      }
      setFiles(prev => [...prev, ...selectedFiles]);
      
      // FIX: Explicitly type `file` as `File` to resolve TypeScript error.
      const newPreviews = selectedFiles.map((file: File) => URL.createObjectURL(file));
      setPreviews(prev => [...prev, ...newPreviews]);
      setFormError(null);
    }
  };

  const removeImage = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  }

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0 || !name.trim() || !description.trim()) {
      setFormError("Vui lòng điền đầy đủ thông tin và tải lên ít nhất 1 ảnh sản phẩm.");
      return;
    }
    setFormError(null);

    const imagePromises = files.map(async file => {
      const data = await fileToBase64(file);
      return { data, mimeType: file.type };
    });
    const images = await Promise.all(imagePromises);

    onSubmit({ images, name, description, category });
  }, [files, name, description, category, onSubmit]);

  return (
    <div className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-lg shadow-2xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="product-image" className="block text-sm font-medium text-gray-300 mb-2">
            Ảnh sản phẩm (tối đa 3 ảnh)
          </label>
          <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-600 px-6 py-10 bg-gray-900/50">
            <div className="text-center">
              <svg className="mx-auto h-12 w-12 text-gray-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" />
              </svg>
              <div className="mt-4 flex text-sm leading-6 text-gray-400">
                <label htmlFor="file-upload" className="relative cursor-pointer rounded-md font-semibold text-indigo-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 hover:text-indigo-300">
                  <span>Tải ảnh lên</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="image/*" onChange={handleFileChange} />
                </label>
                <p className="pl-1">hoặc kéo và thả</p>
              </div>
              <p className="text-xs leading-5 text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
          {previews.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-4">
              {previews.map((src, index) => (
                <div key={index} className="relative group">
                  <img src={src} alt={`Preview ${index}`} className="h-24 w-full object-cover rounded-md" />
                   <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-black bg-opacity-60 text-white rounded-full p-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      &#x2715;
                    </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="product-name" className="block text-sm font-medium text-gray-300">Tên sản phẩm</label>
          <input type="text" id="product-name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
        </div>

        <div>
          <label htmlFor="product-desc" className="block text-sm font-medium text-gray-300">Mô tả ngắn</label>
          <textarea id="product-desc" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"></textarea>
        </div>
        
        <div>
          <label htmlFor="product-category" className="block text-sm font-medium text-gray-300">Ngành hàng</label>
          <select id="product-category" value={category} onChange={e => setCategory(e.target.value)} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        {(formError || error) && (
            <div className="text-red-400 text-sm p-3 bg-red-900/50 rounded-md">
                {formError || error}
            </div>
        )}

        <div>
          <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors">
            {isLoading ? <Spinner /> : <><SparklesIcon className="h-5 w-5 mr-2" /> Tạo kịch bản</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;