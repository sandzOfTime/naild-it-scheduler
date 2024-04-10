import PropTypes from 'prop-types';
import { memo, forwardRef, ReactNode } from 'react';

import Box from '@mui/material/Box';

import { StyledScrollbar, StyledRootScrollbar } from './styles';

// ----------------------------------------------------------------------
type ScrollBarProps = {
    children?: ReactNode;
    sx?: React.CSSProperties;
};

const ScrollBar = forwardRef(({ children, sx, ...other }: ScrollBarProps, ref) => {
    const userAgent = typeof navigator === 'undefined' ? 'SSR' : navigator.userAgent;

    const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);

    if (mobile) {
        return (
            <Box ref={ref} sx={{ overflow: 'auto', ...sx }} {...other}>
                {children}
            </Box>
        );
    }

    return (
        <>
            <StyledRootScrollbar>
                <StyledScrollbar
                    scrollableNodeProps={{
                        ref,
                    }}
                    clickOnTrack={false}
                    sx={sx}
                    {...other}
                >
                    {children}
                </StyledScrollbar>
            </StyledRootScrollbar>
        </>
    );
});


export default memo(ScrollBar);
