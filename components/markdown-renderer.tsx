import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface MarkdownRendererProps {
  content: string;
  style?: {
    body?: any;
    heading1?: any;
    heading2?: any;
    heading3?: any;
    paragraph?: any;
    strong?: any;
    em?: any;
    blockquote?: any;
    listItem?: any;
  };
}

export function MarkdownRenderer({ content, style }: MarkdownRendererProps) {
  const renderContent = () => {
    // Split content by lines for processing
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let currentParagraph: string[] = [];
    let inBlockquote = false;
    let blockquoteLines: string[] = [];
    let listItems: string[] = [];
    let inList = false;

    const flushParagraph = () => {
      if (currentParagraph.length > 0) {
        const text = currentParagraph.join(' ');
        elements.push(
          <Text key={elements.length} style={[styles.paragraph, style?.paragraph]}>
            {parseInlineFormatting(text)}
          </Text>
        );
        currentParagraph = [];
      }
    };

    const flushBlockquote = () => {
      if (blockquoteLines.length > 0) {
        elements.push(
          <View key={elements.length} style={[styles.blockquote, style?.blockquote]}>
            <Text style={[styles.paragraph, style?.paragraph]}>
              {parseInlineFormatting(blockquoteLines.join(' '))}
            </Text>
          </View>
        );
        blockquoteLines = [];
        inBlockquote = false;
      }
    };

    const flushList = () => {
      if (listItems.length > 0) {
        listItems.forEach((item, index) => {
          elements.push(
            <View key={`${elements.length}-${index}`} style={styles.listItem}>
              <Text style={[styles.bullet, style?.listItem]}>• </Text>
              <Text style={[styles.listItemText, style?.listItem]}>
                {parseInlineFormatting(item)}
              </Text>
            </View>
          );
        });
        listItems = [];
        inList = false;
      }
    };

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();

      // Handle empty lines
      if (!trimmedLine) {
        flushParagraph();
        flushBlockquote();
        flushList();
        return;
      }

      // Handle headers
      if (trimmedLine.startsWith('## ')) {
        flushParagraph();
        flushBlockquote();
        flushList();
        elements.push(
          <Text key={elements.length} style={[styles.heading2, style?.heading2]}>
            {parseInlineFormatting(trimmedLine.substring(3))}
          </Text>
        );
        return;
      }

      if (trimmedLine.startsWith('# ')) {
        flushParagraph();
        flushBlockquote();
        flushList();
        elements.push(
          <Text key={elements.length} style={[styles.heading1, style?.heading1]}>
            {parseInlineFormatting(trimmedLine.substring(2))}
          </Text>
        );
        return;
      }

      if (trimmedLine.startsWith('### ')) {
        flushParagraph();
        flushBlockquote();
        flushList();
        elements.push(
          <Text key={elements.length} style={[styles.heading3, style?.heading3]}>
            {parseInlineFormatting(trimmedLine.substring(4))}
          </Text>
        );
        return;
      }

      // Handle blockquotes
      if (trimmedLine.startsWith('>')) {
        flushParagraph();
        flushList();
        inBlockquote = true;
        blockquoteLines.push(trimmedLine.substring(1).trim());
        return;
      }

      if (inBlockquote && !trimmedLine.startsWith('>')) {
        flushBlockquote();
      }

      // Handle list items
      if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        flushParagraph();
        flushBlockquote();
        inList = true;
        listItems.push(trimmedLine.substring(2));
        return;
      }

      // Handle numbered lists
      if (/^\d+\.\s/.test(trimmedLine)) {
        flushParagraph();
        flushBlockquote();
        inList = true;
        listItems.push(trimmedLine.replace(/^\d+\.\s/, ''));
        return;
      }

      if (inList && !trimmedLine.startsWith('-') && !trimmedLine.startsWith('*') && !/^\d+\.\s/.test(trimmedLine)) {
        flushList();
      }

      // Regular paragraph text
      if (!inBlockquote && !inList) {
        currentParagraph.push(trimmedLine);
      }
    });

    // Flush remaining content
    flushParagraph();
    flushBlockquote();
    flushList();

    return elements;
  };

  const parseInlineFormatting = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      // Check for bold (**text**)
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      if (boldMatch && boldMatch.index !== undefined) {
        if (boldMatch.index > 0) {
          parts.push(
            <Text key={key++}>{remaining.substring(0, boldMatch.index)}</Text>
          );
        }
        parts.push(
          <Text key={key++} style={[styles.strong, style?.strong]}>
            {boldMatch[1]}
          </Text>
        );
        remaining = remaining.substring(boldMatch.index + boldMatch[0].length);
        continue;
      }

      // Check for italic (*text*)
      const italicMatch = remaining.match(/\*(.+?)\*/);
      if (italicMatch && italicMatch.index !== undefined) {
        if (italicMatch.index > 0) {
          parts.push(
            <Text key={key++}>{remaining.substring(0, italicMatch.index)}</Text>
          );
        }
        parts.push(
          <Text key={key++} style={[styles.em, style?.em]}>
            {italicMatch[1]}
          </Text>
        );
        remaining = remaining.substring(italicMatch.index + italicMatch[0].length);
        continue;
      }

      // No more formatting, add remaining text
      parts.push(<Text key={key++}>{remaining}</Text>);
      break;
    }

    return parts;
  };

  return <View style={[styles.container, style?.body]}>{renderContent()}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heading1: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 16,
  },
  heading2: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 12,
  },
  heading3: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 10,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 28,
    marginBottom: 16,
  },
  strong: {
    fontWeight: '700',
  },
  em: {
    fontStyle: 'italic',
  },
  blockquote: {
    borderLeftWidth: 4,
    paddingLeft: 16,
    paddingVertical: 12,
    marginVertical: 16,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingLeft: 8,
  },
  bullet: {
    fontSize: 16,
    lineHeight: 28,
    marginRight: 8,
  },
  listItemText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 28,
  },
});
