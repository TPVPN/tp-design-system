import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowUpRight, Home } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@tpvpn/ui/components/ui/command';
import { NAV, SITE } from '@/app/routes';
import { GitHubMark } from '@/components/brand/GitHubMark';

/** ⌘K / Ctrl+K toggles the palette. */
export function useCommandMenu() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return { open, setOpen };
}

const itemClass =
  'gap-3 rounded-[10px] px-3 py-2.5 text-[16px] text-fg-primary data-[selected=true]:bg-[var(--ink)] data-[selected=true]:text-white [&_svg]:text-current data-[selected=true]:[&_svg]:!text-white';

export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const go = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="搜索"
      description="输入页面、组件或 Token 名称"
      showCloseButton={false}
      className="site top-[10%] max-w-[calc(100%-1.5rem)] translate-y-0 overflow-hidden rounded-[20px] border-[3px] border-[var(--ink)] p-0 sm:max-w-[620px]"
    >
      <CommandInput placeholder="搜索页面、组件、Token…" className="h-14 text-[17px]" />
      <CommandList className="max-h-[min(60vh,440px)] px-2 pb-2">
        <CommandEmpty className="py-10 text-sm text-fg-muted">没有匹配的结果</CommandEmpty>
        <CommandGroup heading="首页">
          <CommandItem value="首页 概览 home" onSelect={() => go('/')} className={itemClass}>
            <Home />
            <span>首页</span>
          </CommandItem>
        </CommandGroup>
        {NAV.map((section) => {
          const Icon = section.icon;
          return (
            <CommandGroup key={section.id} heading={section.title}>
              {section.items.map((item) => (
                <CommandItem
                  key={item.path}
                  value={`${item.title} ${item.en} ${item.path}`}
                  onSelect={() => go(item.path)}
                  className={itemClass}
                >
                  <Icon />
                  <span>{item.title}</span>
                  <span className="ml-auto text-[14px] opacity-70">{item.en}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          );
        })}
        <CommandGroup heading="链接">
          <CommandItem
            value="github repository 仓库 源码"
            onSelect={() => {
              onOpenChange(false);
              window.open(SITE.github, '_blank', 'noopener,noreferrer');
            }}
            className={itemClass}
          >
            <GitHubMark size={16} />
            <span>GitHub 仓库</span>
            <ArrowUpRight className="ml-auto" />
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
