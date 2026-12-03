'use client';

import { useState, useTransition, useEffect, useMemo } from 'react';
import type { Profile, Escola } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Building2, ChevronsUpDown, Check, Loader2 } from 'lucide-react';
import { updateSelectedSchool } from '@/app/(app)/profile/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { escolaNoEscopoRegional } from '@/lib/tec-regional';

/** Agrupa as escolas por regional, regionais e escolas em ordem alfabetica. */
function agruparPorRegional(escolas: Escola[]) {
    const groups: Record<string, Escola[]> = {};
    for (const e of escolas) {
        const key = e.regional || 'Sem regional';
        (groups[key] ||= []).push(e);
    }
    return Object.entries(groups)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([regional, lista]) => ({
            regional,
            escolas: [...lista].sort((a, b) => a.escolar.localeCompare(b.escolar)),
        }));
}

type SchoolSelectorProps = {
    userProfile: Profile;
    allEscolas: Escola[];
};

export function SchoolSelector({ userProfile, allEscolas }: SchoolSelectorProps) {
    const { toast } = useToast();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [mounted, setMounted] = useState(false);
    const [open, setOpen] = useState(false);
    const [currentSchoolId, setCurrentSchoolId] = useState(userProfile.ue || '');
    const [viewMode, setViewMode] = useState<'favoritas' | 'todas'>('todas');

    useEffect(() => {
        setMounted(true);
    }, []);

    const ehAdmin = userProfile.role === 'admin';
    // Tecnico Regional troca de escola como o admin, mas so dentro das suas
    // regionais. O servidor (updateSelectedSchool) faz a mesma checagem.
    const ehTecRegional = userProfile.role === 'tec_regional';

    const escolasDisponiveis = useMemo(() => {
        if (!ehTecRegional) return allEscolas;
        return allEscolas.filter(e => escolaNoEscopoRegional(userProfile.regionais_gerenciadas, e.regional));
    }, [ehTecRegional, allEscolas, userProfile.regionais_gerenciadas]);

    const escolasPorRegional = useMemo(() => agruparPorRegional(escolasDisponiveis), [escolasDisponiveis]);

    const favoritas = useMemo(() => {
        const favSet = new Set((userProfile.escolas_favoritas || []).map(String));
        return escolasDisponiveis.filter(e => favSet.has(String(e.id)));
    }, [userProfile.escolas_favoritas, escolasDisponiveis]);

    const favoritasPorRegional = useMemo(() => agruparPorRegional(favoritas), [favoritas]);

    useEffect(() => {
        setViewMode(favoritas.length > 0 ? 'favoritas' : 'todas');
    }, [favoritas.length]);

    const handleSchoolChange = async (newSchoolId: string) => {
        setOpen(false);
        if (newSchoolId === currentSchoolId) return;

        const ueValue = newSchoolId === 'null' ? null : newSchoolId;

        const { error } = await updateSelectedSchool(userProfile.id, ueValue);

        if (error) {
            toast({
                title: 'Erro ao alterar escola',
                description: 'Não foi possível atualizar a escola selecionada.',
                variant: 'destructive',
            });
        } else {
            setCurrentSchoolId(newSchoolId);
            startTransition(() => {
                router.refresh();
            });
            toast({ title: 'Contexto da escola alterado!' });
        }
    };

    if (!mounted) return null;

    const currentSchool = allEscolas.find(s => s.id === (currentSchoolId === 'null' ? null : currentSchoolId));
    const currentSchoolName = currentSchool?.escolar || 'Nenhuma escola selecionada';

    if (ehAdmin || ehTecRegional) {
        return (
            <div data-tutorial="seletor-escola" className="flex flex-wrap items-center gap-x-4 gap-y-1 w-full">
                <div className="flex items-center gap-2">
                    {isPending
                        ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        : <Building2 className="h-5 w-5 text-muted-foreground" />
                    }
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="ghost"
                                role="combobox"
                                aria-expanded={open}
                                disabled={isPending}
                                className="h-auto min-h-9 justify-between gap-2 whitespace-normal py-1 text-left font-normal border-none shadow-none px-2"
                            >
                                <span className="text-sm">
                                    {(currentSchoolId === 'null' || !currentSchoolId) && ehAdmin
                                        ? 'Visualização Geral (Admin)'
                                        : (currentSchool?.escolar ?? 'Selecione uma escola...')}
                                </span>
                                <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[340px] p-0" align="start">
                            <Command>
                                <CommandInput placeholder="Buscar escola por nome..." />
                                {favoritas.length > 0 && (
                                    <div className="flex gap-1 border-b p-1">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={viewMode === 'favoritas' ? 'secondary' : 'ghost'}
                                            className="h-7 flex-1 text-xs"
                                            onClick={() => setViewMode('favoritas')}
                                        >
                                            Favoritas
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={viewMode === 'todas' ? 'secondary' : 'ghost'}
                                            className="h-7 flex-1 text-xs"
                                            onClick={() => setViewMode('todas')}
                                        >
                                            Todas
                                        </Button>
                                    </div>
                                )}
                                <CommandList>
                                    <CommandEmpty>Nenhuma escola encontrada.</CommandEmpty>
                                    {ehAdmin && (
                                        <CommandGroup>
                                            <CommandItem
                                                value="null"
                                                onSelect={() => handleSchoolChange('null')}
                                            >
                                                <Check className={cn('mr-2 h-4 w-4', (!currentSchoolId || currentSchoolId === 'null') ? 'opacity-100' : 'opacity-0')} />
                                                Visualização Geral (Admin)
                                            </CommandItem>
                                        </CommandGroup>
                                    )}
                                    {viewMode === 'favoritas' || ehTecRegional
                                        ? (viewMode === 'favoritas' ? favoritasPorRegional : escolasPorRegional).map(({ regional, escolas }) => (
                                            <CommandGroup key={regional} heading={regional}>
                                                {escolas.map(escola => (
                                                    <CommandItem
                                                        key={escola.id}
                                                        value={escola.escolar}
                                                        onSelect={() => handleSchoolChange(escola.id)}
                                                    >
                                                        <Check className={cn('mr-2 h-4 w-4', String(currentSchoolId) === String(escola.id) ? 'opacity-100' : 'opacity-0')} />
                                                        {escola.escolar}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        ))
                                        : (
                                            <CommandGroup>
                                                {allEscolas.map(escola => (
                                                    <CommandItem
                                                        key={escola.id}
                                                        value={escola.escolar}
                                                        onSelect={() => handleSchoolChange(escola.id)}
                                                    >
                                                        <Check className={cn('mr-2 h-4 w-4', String(currentSchoolId) === String(escola.id) ? 'opacity-100' : 'opacity-0')} />
                                                        {escola.escolar}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        )
                                    }
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>
                {currentSchool && (
                    <div className="hidden lg:flex items-center gap-x-4 gap-y-1 text-xs text-muted-foreground border-l pl-4 flex-wrap">
                        <span>INEP: <span className="font-semibold text-foreground">{currentSchool.inep || 'N/A'}</span></span>
                        <span>Regional: <span className="font-semibold text-foreground">{currentSchool.regional || 'N/A'}</span></span>
                        <span>Município: <span className="font-semibold text-foreground">{currentSchool.cidade || 'N/A'}</span></span>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div data-tutorial="seletor-escola" className="flex flex-wrap items-center gap-x-4 gap-y-1 p-2">
            <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium text-sm text-foreground uppercase">{currentSchoolName}</span>
            </div>
            {currentSchool && (
                <div className="hidden lg:flex items-center gap-x-4 gap-y-1 text-xs text-muted-foreground border-l pl-4 flex-wrap">
                    <span>INEP: <span className="font-semibold text-foreground">{currentSchool.inep || 'N/A'}</span></span>
                    <span>Regional: <span className="font-semibold text-foreground">{currentSchool.regional || 'N/A'}</span></span>
                    <span>Município: <span className="font-semibold text-foreground">{currentSchool.cidade || 'N/A'}</span></span>
                </div>
            )}
        </div>
    );
}
