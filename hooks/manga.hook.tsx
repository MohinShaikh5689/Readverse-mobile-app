import { MangaChapterSummary, MangaInfo, MangaSource } from "@/utils/api";
import { createContext, useContext, useState } from "react";

type ReaderContextType = {
  mangaId: string | null;
  setMangaId: (id: string | null) => void;

  source: MangaSource | null;
  setSource: (source: MangaSource | null) => void;

  lastReadChapterUrl: string | null;
  setLastReadChapterUrl: (url: string | null) => void;

   mangaDetails: MangaInfo | null;
   setMangaDetails: (details: MangaInfo | null) => void;

   chapterList: MangaChapterSummary[] | null;
   setChapterList: (list: MangaChapterSummary[] | null) => void;
};

const ReaderContext = createContext<ReaderContextType | undefined>(undefined);

export const ReaderProvider = ({ children }: { children: React.ReactNode }) => {
    const [mangaId, setMangaId] = useState<string | null>(null);
    const [source, setSource] = useState<MangaSource | null>(null);
    const [lastReadChapterUrl, setLastReadChapterUrl] = useState<string | null>(null);
    const [mangaDetails, setMangaDetails] = useState<MangaInfo | null>(null);
    const [chapterList, setChapterList] = useState<MangaChapterSummary[] | null>(null);

    const value: ReaderContextType = {
        mangaId,
        setMangaId,
        source,
        setSource,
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