import { useRef } from "react";
import { Upload, Link2, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export interface MediaSlotItem {
  id: string;
  image: string;
  title?: string;
  subtitle?: string;
  category?: string;
  tag?: string;
  description?: string;
  color?: string;
  number?: string;
  stepNumber?: string;
}

interface MediaSlotsEditorProps<T extends MediaSlotItem> {
  heading?: string;
  items: T[];
  defaultItems: T[];
  showImage?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showCategory?: boolean;
  showTag?: boolean;
  showDescription?: boolean;
  showColor?: boolean;
  uppercaseTitle?: boolean;
  onChange: (nextItems: T[]) => void;
}

const isDataOrLocalAsset = (src: string) =>
  src.startsWith("data:") || src.startsWith("/assets/") || src.startsWith("/src/");

export function MediaSlotsEditor<T extends MediaSlotItem>({
  heading = "Custom Images & Labels",
  items,
  defaultItems,
  showImage = true,
  showTitle = true,
  showSubtitle = false,
  showCategory = false,
  showTag = false,
  showDescription = false,
  showColor = false,
  uppercaseTitle = false,
  onChange,
}: MediaSlotsEditorProps<T>) {
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const updateSlot = (idx: number, patch: Partial<T>) => {
    onChange(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleFileChange = (idx: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSlot(idx, { image: reader.result } as Partial<T>);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="border-t border-border pt-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
          {heading}
        </Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(defaultItems)}
          className="h-7 px-2.5 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-3 w-3" /> Reset Slots
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map((item, idx) => {
          const urlDisplayValue = isDataOrLocalAsset(item.image) ? "" : item.image;
          return (
            <div
              key={item.id}
              className="rounded-lg border border-border/80 bg-background/50 p-3 flex gap-3 items-start"
            >
              {showImage && (
                <div className="w-14 h-14 rounded-md overflow-hidden border border-border bg-black/20 shrink-0">
                  <img
                    src={item.image}
                    alt={item.title || `Slot ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-2">
                {showImage && (
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={(el) => {
                        fileInputRefs.current[item.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        handleFileChange(idx, file);
                        e.target.value = "";
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRefs.current[item.id]?.click()}
                      className="h-7 px-2 text-[11px] gap-1 shrink-0"
                    >
                      <Upload className="h-3 w-3" /> Upload
                    </Button>

                    <div className="relative flex-1 min-w-0">
                      <Link2 className="h-3 w-3 text-muted-foreground absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        type="url"
                        value={urlDisplayValue}
                        placeholder="Paste image URL..."
                        onChange={(e) =>
                          updateSlot(idx, { image: e.target.value } as Partial<T>)
                        }
                        className="h-7 pl-6 text-[11px] font-mono"
                      />
                    </div>
                  </div>
                )}

                {showTag && (
                  <Input
                    value={item.tag ?? ""}
                    placeholder={`Tag ${idx + 1}`}
                    maxLength={32}
                    onChange={(e) =>
                      updateSlot(idx, { tag: e.target.value } as Partial<T>)
                    }
                    className="h-7 text-[11px]"
                  />
                )}

                {showTitle && (
                  <Input
                    value={(item.title ?? "").replace(/\n/g, " / ")}
                    placeholder={`Title ${idx + 1}`}
                    maxLength={48}
                    onChange={(e) =>
                      updateSlot(idx, {
                        title: (uppercaseTitle
                          ? e.target.value.toUpperCase()
                          : e.target.value
                        ).replace(/\s*\/\s*/g, "\n"),
                      } as Partial<T>)
                    }
                    className="h-7 text-[11px]"
                  />
                )}

                {showCategory && (
                  <Input
                    value={item.category ?? ""}
                    placeholder="Category"
                    maxLength={28}
                    onChange={(e) =>
                      updateSlot(idx, { category: e.target.value } as Partial<T>)
                    }
                    className="h-7 text-[11px]"
                  />
                )}

                {showSubtitle && (
                  <Input
                    value={item.subtitle ?? ""}
                    placeholder="Subtitle"
                    maxLength={48}
                    onChange={(e) =>
                      updateSlot(idx, { subtitle: e.target.value } as Partial<T>)
                    }
                    className="h-7 text-[11px]"
                  />
                )}

                {showDescription && (
                  <textarea
                    value={item.description ?? ""}
                    placeholder={`Description ${idx + 1}`}
                    rows={2}
                    maxLength={220}
                    onChange={(e) =>
                      updateSlot(idx, { description: e.target.value } as Partial<T>)
                    }
                    className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-[11px] leading-snug text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
                  />
                )}

                {showColor && (
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={item.color ?? "#EFEBE6"}
                      onChange={(e) =>
                        updateSlot(idx, { color: e.target.value } as Partial<T>)
                      }
                      className="w-7 h-6 rounded border border-border bg-transparent cursor-pointer shrink-0"
                    />
                    <Input
                      value={item.color ?? "#EFEBE6"}
                      onChange={(e) =>
                        updateSlot(idx, { color: e.target.value } as Partial<T>)
                      }
                      className="h-6 text-[11px] font-mono"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MediaSlotsEditor;
