import { MangaChapters, MangaDetails } from "@/utils/api";
import { createContext, useContext, useState } from "react";

type ReaderContextType = {
  mangaId: string | null;
  setMangaId: (id: string | null) => void;

  lastReadChapterUrl: string | null;
  setLastReadChapterUrl: (url: string | null) => void;

   mangaDetails: MangaDetails | null; // or your own type
   setMangaDetails: (details: MangaDetails | null) => void;

   chapterList: MangaChapters[] | null; // or your own type
   setChapterList: (list: MangaChapters[] | null) => void;
};

const ReaderContext = createContext<ReaderContextType | undefined>(undefined);

export const ReaderProvider = ({ children }: { children: React.ReactNode }) => {
    const [mangaId, setMangaId] = useState<string | null>(null);
    const [lastReadChapterUrl, setLastReadChapterUrl] = useState<string | null>(null);
    const [mangaDetails, setMangaDetails] = useState<MangaDetails | null>(null);
    const [chapterList, setChapterList] = useState<MangaChapters[] | null>(null);

    const value: ReaderContextType = {
        mangaId,
        setMangaId,
        lastReadChapterUrl,
        setLastReadChapterUrl,
        mangaDetails,
        setMangaDetails,
        chapterList,
        setChapterList,
    };

    return <ReaderContext.Provider value={value}>{children}</ReaderContext.Provider>;

};

export const useReaderContext = ():ReaderContextType => {
    const context = useContext(ReaderContext);
    if (!context) {
        throw new Error('useReaderContext must be used within a ReaderProvider');
    }
    return context;
};

export default ReaderContext;