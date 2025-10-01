import React from 'react';
import type { Message as MessageType } from '../types';
import SourceCard from './SourceCard';

interface MessageProps {
  message: MessageType;
}

const UserAvatar = () => <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white">U</div>;
const BotAvatar = () => <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center font-bold text-white">AI</div>;

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  let remainingText = message.text;
  const images: { id: string; url: string }[] = [];

  if (!isUser) {
    // Add images from message.files which come from `message_file` events
    if (message.files) {
      message.files.forEach(file => {
        if (file.type === 'image') {
          images.push({ id: file.id, url: file.url });
        }
      });
    }

    // Extract images from markdown in message.text
    const markdownImageRegex = /!\[.*?\]\((.*?)\)/g;
    let match;
    while ((match = markdownImageRegex.exec(remainingText)) !== null) {
      // Use URL as part of the key to help with deduplication
      images.push({ id: `text-img-${match[1]}`, url: match[1] });
    }
    
    // Remove markdown from text if images were found in it
    if (images.length > (message.files?.length || 0)) {
        remainingText = remainingText.replace(markdownImageRegex, '').trim();
    }
  }

  // Deduplicate images based on URL, in case the same image is sent via text and file event
  const uniqueImages = Array.from(new Map(images.map(img => [img.url, img])).values());


  return (
    <div className={`flex gap-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && <BotAvatar />}
      <div className={`max-w-2xl w-full ${isUser ? 'order-last' : ''}`}>
        <div className={`px-4 py-3 rounded-xl ${isUser ? 'bg-indigo-600 text-white' : 'bg-gray-700'}`}>
          {/* Only render text if it's not empty, especially after removing image markdown */}
          {remainingText && <p className="whitespace-pre-wrap">{remainingText}</p>}
          
          {uniqueImages.length > 0 && (
            <div className={`mt-4 grid grid-cols-1 ${uniqueImages.length > 1 ? 'sm:grid-cols-2' : ''} gap-2`}>
              {uniqueImages.map(img => (
                <div key={img.id} className="rounded-lg overflow-hidden border border-gray-600">
                  <img src={img.url} alt="Generated content" className="w-full h-auto object-cover" />
                </div>
              ))}
            </div>
          )}

          {message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-3 border-t border-gray-600">
              <h4 className="text-sm font-semibold mb-2 text-gray-300">Sources:</h4>
              <div className="space-y-2">
                {message.sources.map(source => (
                  <SourceCard key={source.segment_id} source={source} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {isUser && <UserAvatar />}
    </div>
  );
};

export default Message;
