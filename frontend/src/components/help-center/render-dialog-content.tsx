import React from 'react';
import '@/styles/rich-content-renderer.css';

interface RichContentProps {
  content: any;
}

const RichContentRenderer: React.FC<RichContentProps> = ({ content }) => {
  const renderContent = (node: any): React.ReactNode => {
    switch (node.type) {
      case 'doc':
        return <div className="rich-content">{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</div>;
      case 'paragraph':
        return <p>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</p>;
      case 'text':
        if (node.marks) {
          return node.marks.reduce((acc: React.ReactNode, mark: any) => {
            switch (mark.type) {
              case 'link':
                return <a href={mark.attrs.href}>{acc}</a>;
              case 'strong':
                return <strong>{acc}</strong>;
              case 'em':
                return <em>{acc}</em>;
              case 'strike':
                return <s>{acc}</s>;
              case 'code':
                return <code>{acc}</code>;
              default:
                return acc;
            }
          }, node.text);
        }
        return node.text;
      case 'bulletList':
        return <ul>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</ul>;
      case 'orderedList':
        return <ol>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</ol>;
      case 'listItem':
        return <li>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</li>;
      case 'taskList':
        return <ul className="task-list">{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</ul>;
      case 'taskItem':
        return (
          <li className="task-item">
            <input type="checkbox" checked={node.attrs.state === 'DONE'} readOnly />
            <span>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</span>
          </li>
        );
      case 'decisionList':
        return <ul className="decision-list">{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</ul>;
      case 'decisionItem':
        return (
          <li className="decision-item">
            <span className="decision-icon">🚩</span>
            <span>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</span>
          </li>
        );
      case 'table':
        return (
          <table>
            <tbody>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</tbody>
          </table>
        );
      case 'tableRow':
        return <tr>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</tr>;
      case 'tableHeader':
        return <th>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</th>;
      case 'tableCell':
        return <td>{node.content.map((n: any, i: number) => <React.Fragment key={i}>{renderContent(n)}</React.Fragment>)}</td>;
      case 'mention':
        return <span className="mention">@{node.attrs.text}</span>;
      case 'hardBreak':
        return <br />;
      default:
        console.warn('Unhandled node type:', node.type);
        return null;
    }
  };

  return <>{renderContent(content)}</>;
};

export default RichContentRenderer;
